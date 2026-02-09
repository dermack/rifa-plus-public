const express = require('express');
const multer = require('multer');
const path = require('path');
const pool = require('../db');  // ajuste o caminho se necessário
const { sendMail } = require('../mail/mail.service');


const router = express.Router();


router.post('/reserva', async (req, res) => {
  const { rifa_id, numeros, nome, telefone, email } = req.body;

  try {
    // Busca no banco os números que já estão reservados
    const query = `
      SELECT numero 
      FROM numeros 
      WHERE rifa_id = $1 AND numero = ANY($2) AND status != 'D'
    `;

    const { rows: numerosIndisponiveis } = await pool.query(query, [rifa_id, numeros]);

    if (numerosIndisponiveis.length > 0) {
      const indisponiveis = numerosIndisponiveis.map(n => n.numero);
      return res.status(409).json({
        message: 'Alguns números já foram reservados.',
        numerosIndisponiveis: indisponiveis
      });
    }

    // Se todos estiverem disponíveis, faz a reserva
    const reservaQuery = `
      UPDATE numeros
      SET status = 'R',
          comprador = $1,
          telefone = $2,
          email_comprador = $3,
          data_reserva = NOW()
      WHERE rifa_id = $4 AND numero = ANY($5)
    `;

    await pool.query(reservaQuery, [nome, telefone, email, rifa_id, numeros]);



    /*------------------------------------------------
    -- Busca Info para enviar e-mails
    -------------------------------------------------*/ 
    const qInfo = `
      SELECT usr.email, rf.valor_cota
      FROM rifas rf
      INNER JOIN usuarios usr
        ON usr.id = rf.usuario_id
      WHERE rf.id = $1
    `;
    const info = await pool.query(qInfo, [rifa_id]);
    console.log(info.rows[0]);
    const { email: emailOwner, valor_cota } = info.rows[0];
    const total = valor_cota * numeros.length;
    const valor_total = total.toFixed(2).replace('.', ',');  // formatado

    /*------------------------------------------------
    -- Envia e-mail de confirmação da reserva para o comprador
    -------------------------------------------------*/ 
    await sendMail({
      to: email,
      subject: "Sua reserva foi feita!",
      template: 'confirmed_reservation',
      variables: {
            numeros: numeros.length,
            valor_total: valor_total
        }
    });

    /*------------------------------------------------
    -- Envia e-mail de notificação de reserva para o dono da rifa
    -------------------------------------------------*/    
    console.log(emailOwner);
    

    await sendMail({
      to: emailOwner,
      subject: "Você tem uma nova reserva!",
      html: `
        <h2>Nova reserva realizada!</h2>
        <p>Foi realizado uma reserva de ${numeros.length} número(s)</p>
        <p>Total: R$ ${valor_total}</p>
        <p>Comprador: ${nome} </p>
        <p>E-mail: ${email} </p>
        <p>Verifique o pagamento antes de confirmar a compra.</p>
      `
    });

    /*------------------------------------------------*/

    res.status(200).json({ message: 'Reserva feita com sucesso!' });

  } catch (error) {
    console.error('Erro ao reservar números:', error);
    res.status(500).json({ error: 'Erro interno ao processar a reserva.' });
  }
});


router.post('/confirma', async (req, res) => {
    const { status, email, rifaID, dados } = req.body;
    const listaDados = Array.isArray(dados) ? dados : [dados];
    let numeros = [];

    for(const numero of listaDados){
      numeros.push(numero.id);
    }

    console.log(numeros);

    try {
        const result = await pool.query(
            'UPDATE numeros SET status = $1 WHERE email_comprador = $2 AND rifa_id = $3 AND id = ANY($4) RETURNING email_comprador',
            [status, email, rifaID, numeros]
        );

        /*------------------------------------------------
        -- Envia e-mail para comprador confirmando reserva
        -------------------------------------------------*/ 
        if (result.rows.length > 0) {
          const email = result.rows[0].email_comprador;

          await sendMail({
            to: email,
            subject: "Seus números foram confirmados!",
            template: 'confirmed_buy'
          });
        }        
        /*------------------------------------------------*/

        res.status(200).json({ 
            message: 'Confirmado a compra dos números de $1!',
            email: email
         });
    } catch (error) {
      console.error('Erro ao confirmar reserva:', error);
      res.status(500).json({ error: 'Erro interno ao confirmar a reserva.' });
    }
});


router.post('/cancelaReserva', async (req, res) => {
    const { status, email, rifaID, dados } = req.body;
    const listaDados = Array.isArray(dados) ? dados : [dados];
    let numeros = [];

    for(const numero of listaDados){
      numeros.push(numero.id);
    }

    console.log(numeros);

    try {
        const result = await pool.query(
            `UPDATE numeros SET status = $1, comprador = NULL, telefone = NULL,
                                data_reserva = NULL, email_comprador = NULL 
             WHERE email_comprador = $2 AND rifa_id = $3 AND id = ANY($4)`,
            [status, email, rifaID, numeros]
        );

        res.status(200).json({ 
            message: 'Cancelado a reserva de $1!',
            email_comprador: email_comprador
         });
    } catch (error) {
        console.error('Erro ao cancelar reserva:', error);
        res.status(500).json({ error: 'Erro interno ao cancelar a reserva.' });
    }
});


module.exports = router;