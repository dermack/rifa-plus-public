const express = require('express');
const pool = require('../db');  // ajuste o caminho se necessário
const jwt = require('jsonwebtoken');
const crypto = require("crypto");
const uploadS3 = require('../middlewares/upload');
const { s3Client } = require('../awsConfig'); // Importa o cliente S3 V3
const { DeleteObjectCommand } = require('@aws-sdk/client-s3'); // <-- NOVO COMANDO V3!
const { sendMail } = require('../mail/mail.service');





const router = express.Router();

// Configurar multer para salvar imagens em uploads/
/*const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });*/

// Rota de cadastro com upload
router.post('/', uploadS3.single('imagem'), async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Token não fornecido' });

    const imagem_url = req.file ? req.file.location : ''; // <---- Use req.file.location

    const { titulo, descricao, quantidade_numeros, valor_cota, chave_pix, telefone } = req.body;
    //let { premios } = req.body;

    const data_sorteio = req.body.data_sorteio === "" ? null : req.body.data_sorteio;

    // Sefor string, convert pra assay, se for array deixa como está, se não array vazio
    const premios = typeof req.body.premios === 'string' 
        ? JSON.parse(req.body.premios)
        : Array.isArray(req.body.premios) 
        ? req.body.premios 
        : [];;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.userId;

        const result = await pool.query(
            'INSERT INTO rifas (titulo, descricao, valor_cota, quantidade_numeros, imagem_url, chave_pix, telefone, data_sorteio, usuario_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id',
            [titulo, descricao, valor_cota, quantidade_numeros, imagem_url, chave_pix, telefone, data_sorteio, userId]
        );

        // Retorna o ID da rifa criada
        const newRifaId = result.rows[0].id;

        // Insere os Prêmios
        await Promise.all(
            premios.map(premio =>
                pool.query(
                'INSERT INTO premios (descricao, rifa_id) VALUES ($1, $2)',
                [premio, newRifaId]
                )
            )
        );

        // Insere os números na tabela de acordo com a quantidade escolhida
        for (let numero = 1; numero <= quantidade_numeros; numero++) {
            await pool.query(
                'INSERT INTO numeros (numero, status, rifa_id) VALUES ($1, $2, $3)',
                [numero, 'D', newRifaId]
            );            
        }
        res.status(201).json({ message: 'Rifa criada com sucesso!', id: newRifaId });

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao cadastrar rifa');
    }
});

router.get('/vendas', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const periodo = req.query.periodo; // <-- CERTO

    if (!token) return res.status(401).json({ message: 'Token não fornecido' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.userId;

        let query;
        
        switch (periodo) {
            case 'semana':
                query = `
                    SELECT 
                        TO_CHAR(num.data_reserva, 'DD/MM/YYYY') AS label, 
                        SUM(rf.valor_cota) AS valor
                    FROM numeros num
                    INNER JOIN rifas rf
                        ON rf.id = num.rifa_id
                    WHERE num.status = 'V'
                    AND num.data_reserva >= NOW() - INTERVAL '7 days'
                    AND rf.usuario_id = $1
                    GROUP BY 1
                    ORDER BY MIN(num.data_reserva)
                    `;
                break;
            case 'mes':
                query = `
                    SELECT 
                        TO_CHAR(num.data_reserva, 'DD/MM/YYYY') AS label, 
                        SUM(rf.valor_cota) AS valor
                    FROM numeros num
                    INNER JOIN rifas rf
                        ON rf.id = num.rifa_id
                    WHERE num.status = 'V'
                    AND num.data_reserva >= NOW() - INTERVAL '1 month'
                    AND rf.usuario_id = $1
                    GROUP BY 1
                    ORDER BY MIN(num.data_reserva)
                    `;
                break;
            case 'ano':
                query = `
                    SELECT 
                        TO_CHAR(num.data_reserva, 'MM/YYYY') AS label, 
                        SUM(rf.valor_cota) AS valor
                    FROM numeros num
                    INNER JOIN rifas rf
                        ON rf.id = num.rifa_id
                    WHERE num.status = 'V'
                    AND num.data_reserva >= NOW() - INTERVAL '1 year'
                    AND rf.usuario_id = $1
                    GROUP BY 1
                    ORDER BY MIN(num.data_reserva)
                    `;
                break;        
            default:
                break;
        }
        

        if (!query) {
            return res.status(400).json({ message: "Período inválido" });
        }

        const result = await pool.query(query, [userId]);
        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao buscar dados das vendas');
    }
});

router.get('/buyers', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) return res.status(401).json({ message: 'Token não fornecido' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.userId;

        let query = `
                SELECT 
                    num.comprador as nome,
                    num.email_comprador as email,
                    count(1) as bilhetes
                FROM numeros num
                INNER JOIN rifas rf
                    ON rf.id = num.rifa_id
                WHERE num.status = 'V'
                AND rf.usuario_id = $1
                GROUP BY num.comprador, num.email_comprador
                ORDER by 3 desc
                LIMIT 6`;

        if (!query) {
            return res.status(400).json({ message: "Período inválido" });
        }

        const result = await pool.query(query, [userId]);
        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao buscar dados das vendas');
    }
});

// Função auxiliar para extrair o caminho (Key) do arquivo na URL do S3
function getS3KeyFromUrl(url) {
    try {
        // Cria um objeto URL nativo do Node/Browser
        const urlObject = new URL(url);
        
        // O .pathname retorna o caminho completo, ex: "/rifas/1762395648867-972685575"
        // Usamos .substring(1) para remover a barra inicial (/)
        console.log('aaaaaaaaaaaaaa    -> ' + urlObject.pathname.substring(1));
        return urlObject.pathname.substring(1); 
        
    } catch (e) {
        // Se a URL for inválida (ex: caminhos locais antigos), retorna nulo
        console.error("ERRO: URL inválida no getS3KeyFromUrl:", e);
        return null;
    }
}


// Rota de Edição com upload
router.put('/:rifaID', uploadS3.single('imagem'), async (req, res) => {
    
    const rifaID = req.params.rifaID;
    const { titulo, descricao, quantidade_numeros, valor_cota, chave_pix, usuario_id, telefone } = req.body;
    const data_sorteio = req.body.data_sorteio === "" ? null : req.body.data_sorteio;

    // 1. Consulta a URL antiga no DB
    const result = await pool.query('SELECT imagem_url FROM rifas WHERE id = $1', [rifaID]);
    const imagemAntigaUrl = result.rows[0]?.imagem_url;


    let imagem_url = imagemAntigaUrl; // Assume que a URL antiga será mantida por padrão
    let keyAntiga = null; // Key (caminho) do arquivo a ser deletado no S3

    // 2. Verifica se um novo arquivo foi enviado pelo MulterS3
    if (req.file) {
        // Nova URL do S3 (location)
        imagem_url = req.file.location;
        
        // 3. Se existe uma imagem antiga E ela é uma URL válida do S3, preparamos a exclusão
        if (imagemAntigaUrl && imagemAntigaUrl.startsWith('http')) {
            keyAntiga = getS3KeyFromUrl(imagemAntigaUrl);
        }
    } 
    // Se req.file for null, imagem_url já será imagemAntigaUrl, e nada acontece com o S3


    // 4. Excluir o arquivo antigo do S3 (SÓ se uma nova imagem foi enviada)
    if (keyAntiga) {
        const params = {
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: keyAntiga
        };

        // Cria o comando de deleção V3
        const command = new DeleteObjectCommand(params); 

        try {
            // Envia o comando para o S3
            await s3Client.send(command); 
            console.log('Imagem antiga apagada do S3 (V3) com sucesso:', keyAntiga);
        } catch (err) {
            console.error('ERRO ao apagar imagem antiga do S3 (V3):', err);
        }
    }

    try {
        // 5. Atualiza o DB com a nova URL (ou a URL antiga, se nada mudou)
        const result = await pool.query(
            'UPDATE rifas SET titulo = $1, descricao = $2, valor_cota = $3, quantidade_numeros = $4, imagem_url = $5, chave_pix = $6, usuario_id = $7, data_sorteio = $8, telefone = $9 WHERE id = $10',
            [titulo, descricao, valor_cota, quantidade_numeros, imagem_url, chave_pix, usuario_id, data_sorteio, telefone, rifaID]
        );

        // ... (O resto da lógica de Prêmios e Números é o mesmo) ...

        const premios = typeof req.body.premios === 'string' 
            ? JSON.parse(req.body.premios)
            : Array.isArray(req.body.premios) 
            ? req.body.premios 
            : [];;

        await pool.query('DELETE FROM premios WHERE rifa_id = $1', [rifaID]);

        await Promise.all(
            premios.map(premio =>
                pool.query(
                'INSERT INTO premios (descricao, rifa_id) VALUES ($1, $2)',
                [premio, rifaID]
                )
            )
        );

        // Converte para número inteiro caso venha como string
        const totalNumeros = parseInt(quantidade_numeros, 10);
        const resNumber = await pool.query('SELECT COUNT(1) FROM numeros WHERE rifa_id = $1', [rifaID]);
        const actualNumbers = parseInt(resNumber.rows[0].count, 10);

        if (actualNumbers !== totalNumeros) {

            // Apaga os números
            await pool.query('DELETE FROM numeros WHERE rifa_id = $1', [rifaID]);
            
            // Cria de novo com a nova quantia
            for (let numero = 1; numero <= quantidade_numeros; numero++) {
                await pool.query(
                    'INSERT INTO numeros (numero, status, rifa_id) VALUES ($1, $2, $3)',
                    [numero, 'D', rifaID]
                );            
            }
        }
        res.status(200).json({ message: 'Rifa editada com sucesso!'});

    } catch (error) {
        // Se o DB falhar, a imagem nova permanece no S3, mas o dado do DB não é atualizado.
        console.error(error);
        res.status(500).send('Erro ao editar rifa');
    }
});


/**
 * Listar Rifas do Usuário
 */
router.get('/', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Token não fornecido' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.userId;

        const result = await pool.query(
            'SELECT * FROM rifas WHERE usuario_id = $1 ORDER BY id DESC',
            [userId]
        );

        res.json(result.rows);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expirado' });
        }
        res.status(500).send('Erro ao buscar rifas do usuário');
    }
});

/**
 * Rota para buscar Rifa Específica
 *  - Privado - 
 */
router.get('/:id', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const rifaId = req.params.id;

    if (!token) return res.status(401).json({ message: 'Token não fornecido' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.userId;

        // Buscar a rifa apenas se ela pertencer ao usuário logado
        const result = await pool.query(
            'SELECT * FROM rifas WHERE id = $1 AND usuario_id = $2',
            [rifaId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Rifa não encontrada ou acesso negado' });
        }

        const rifa = result.rows[0];

        // Buscar prêmios relacionados
        const premiosResult = await pool.query(
            'SELECT descricao FROM premios WHERE rifa_id = $1',
            [rifaId]
        );

        // Adicionar array de prêmios no objeto da rifa
        rifa.premios = premiosResult.rows.map(row => row.descricao);

        res.json(rifa);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expirado' });
        }
        console.error(error);
        res.status(500).send('Erro ao buscar a rifa');
    }
});


router.patch('/:id/ativar', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const link = req.headers.link;
    const rifaId = req.params.id;

    if (!token) return res.status(401).json({ message: 'Token não fornecido' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.userId;

        // Atualizar apenas se a rifa pertencer ao usuário logado
        const result = await pool.query(
            'UPDATE rifas SET status = $1 WHERE id = $2 AND usuario_id = $3 RETURNING *',
            ['Ativa', rifaId, userId]
        );

        if (result.rowCount === 0) {
            return res.status(403).json({ message: 'Rifa não encontrada ou não pertence a este usuário' });
        }

        /*------------------------------------------------
        -- Envia e-mail para o owner com o link da rifa
        -------------------------------------------------*/ 
        const qInfo = `
            SELECT usr.email
            FROM rifas rf
            INNER JOIN usuarios usr
                ON usr.id = rf.usuario_id
            WHERE rf.id = $1
            `;
        const info = await pool.query(qInfo, [rifaId]);

        const { email } = info.rows[0];

        await sendMail({
            to: email,
            subject: "Sua rifa está Online!",
            html: `
            <h2>Rifa Ativa!</h2>
            <p>Ihaaa! Sua rifa foi ativada com sucesso!</p>
            <p>Pode compartilhar o link abaixo para começar a vender.</p>
            <p>${link}</p>
            <p>Boas vendas!</p>
            `
        });
        /*------------------------------------------------*/

        res.json({
            message: 'Rifa ativada com sucesso',
            rifa: result.rows[0]
        });

    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expirado' });
        }
        console.error(error);
        res.status(500).send('Erro ao ativar a rifa');
    }
});


/**
 * Deletar Rifa
 */
router.delete('/:rifaID', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const rifaID = req.params.rifaID;
    const fs = require('fs');
    const path = require('path');

  if (!token) return res.status(401).json({ message: 'Token não fornecido' });
  if (!rifaID) return res.status(400).json({ message: 'ID da rifa não fornecido' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userID = decoded.userId;
    

    // Opcional: verifique se pertence ao usuário e pega imagem
    const result = await pool.query('SELECT * FROM rifas WHERE id = $1 AND usuario_id = $2', [rifaID, userID]);
    if (result.rowCount === 0) {
        return res.status(403).json({ message: 'Você não tem permissão para excluir essa rifa' });
    }

    const imagem = result.rows[0].imagem_url;

    // Exlui a imagem do servidor
    if (imagem) {
        const caminhoImagem = path.join(__dirname, '..', imagem); // ajuste o path conforme seu projeto

        fs.unlink(caminhoImagem, (err) => {
            if (err) {
                console.error('Erro ao apagar imagem antiga:', err);
            } else {
                console.log('Imagem antiga apagada com sucesso.');
            }
        });
    }

    await pool.query('DELETE FROM numeros WHERE rifa_id = $1', [rifaID]);
    await pool.query('DELETE FROM premios WHERE rifa_id = $1', [rifaID]);
    await pool.query('DELETE FROM rifas WHERE id = $1', [rifaID]);

    res.status(200).json({ message: 'Rifa excluída com sucesso!' });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expirado' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erro ao excluir a rifa' });
  }
});



router.get('/:id/numeros', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    const rifaId = req.params.id;

    if (!token) return res.status(401).json({ message: 'Token não fornecido' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.userId;

        // Verifica se a rifa pertence ao usuário
        const rifaCheck = await pool.query(
            'SELECT id FROM rifas WHERE id = $1 AND usuario_id = $2',
            [rifaId, userId]
        );

        if (rifaCheck.rows.length === 0) {
            return res.status(403).json({ message: 'Acesso negado: essa rifa não pertence a você' });
        }

        // Seleciona todos os números da rifa
        const result = await pool.query(
            'SELECT * FROM numeros WHERE rifa_id = $1 ORDER BY numero ASC',
            [rifaId]
        );

        res.json(result.rows);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expirado' });
        }
        console.error(error);
        res.status(500).send('Erro ao buscar números da rifa');
    }
});


// Busca dono da rifa
router.get("/:id/owner", async (req, res) => {
    const RifaId = req.params.id;

    const result = await pool.query(`SELECT nome 
                                    FROM usuarios u
                                    INNER JOIN rifas r
                                        ON r.usuario_id = u.id
                                    WHERE r.id = $1`, [RifaId]);    
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Rifa não encontrada' });
    }

    const owner = result.rows;
    console.log(owner[0]);
    // Retorna a rifa
    res.json(owner[0]);
});


/**
 * Registrar Commit
 */

// POST /rifas/:id/commit
router.post("/:id/commit", async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Token não fornecido' });

  const id = req.params.id;

  const secret = crypto.randomBytes(32).toString("hex");
  const commit = crypto.createHash("sha256").update(id + secret).digest("hex");

  await pool.query(
    "UPDATE rifas SET sorteio_commit=$1, sorteio_secret=$2 WHERE id=$3",
    [commit, secret, id]
  );

  res.json({ commit });
});



/**
 * Fazer sorteio
 */
router.post("/:RifaId/sortear", async (req, res) => {
    const { RifaId } = req.params;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Token não fornecido' });

    // Busca rifa + prêmios + numeros
    const { rows: rifaRows } = await pool.query("SELECT * FROM rifas WHERE id=$1", [RifaId]);
    const rifa = rifaRows[0];
    if (!rifa) return res.status(404).json({ error: "Rifa não encontrada" });

    const { rows: premios } = await pool.query("SELECT * FROM premios WHERE rifa_id=$1 ORDER BY ordem_sorteio ASC", [RifaId]);
    const { rows: numeros } = await pool.query("SELECT * FROM numeros WHERE rifa_id=$1 AND status = 'V'", [RifaId]);


    if (premios.length === 0) return res.status(400).json({ error: "Nenhum prêmio cadastrado" });
    if (numeros.length === 0) return res.status(400).json({ error: "Nenhuma reserva disponível" });

    // Usa secret como seed (simples)
    const seed = parseInt(crypto.createHash("sha256").update(rifa.sorteio_secret).digest("hex").slice(0, 8), 16);
    let rngState = seed;

    function random() {
        rngState = (rngState * 9301 + 49297) % 233280;
        return rngState / 233280;
    }

    const ganhadores = [];
    const usados = new Set();

    try {
        for (const premio of premios) {
            let candidatos = numeros.filter(r => !usados.has(r.id));

            if (candidatos.length === 0) break; // acabou candidatos

            const sorteado = candidatos[Math.floor(random() * candidatos.length)];

            usados.add(sorteado.id);

            await pool.query(
                "UPDATE premios SET numero_ganhador=$1 WHERE id=$2",
                [sorteado.id, premio.id]
            );

            /* --- Insere registro dos ganhadores e premios do sorteio --- */
            await pool.query(
                "INSERT INTO sorteios (rifa_id, premio_id, numero_ganhador, nome_ganhador, telefone_ganhador, data) VALUES ($1,$2,$3,$4,$5, NOW())",
                [RifaId, premio.id, sorteado.numero, sorteado.comprador, sorteado.telefone]
            );

            await pool.query(
                "UPDATE rifas SET status=$1 WHERE id=$2",
                ['Concluída', RifaId]
            );

            ganhadores.push({
                premio: premio.descricao,
                numero: sorteado.numero,
                comprador: sorteado.comprador || sorteado.telefone
            });
        }

    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expirado' });
        }
        console.error(error);
        res.status(500).send('Erro ao realizar o sorteio');
    }  

    res.json({ ganhadores, commit: rifa.sorteio_commit });
});


// GET /rifas/:id/reveal
router.get("/:id/reveal", async (req, res) => {
  const { id } = req.params;
  const { rows } = await pool.query("SELECT sorteio_secret, sorteio_commit FROM rifas WHERE id=$1", [id]);
  if (rows.length === 0) return res.status(404).json({ error: "Rifa não encontrada" });

  const { sorteio_secret, sorteio_commit } = rows[0];
  const check = crypto.createHash("sha256").update(id + sorteio_secret).digest("hex");

  if (check !== sorteio_commit) {
    return res.status(400).json({ error: "Commit inválido" });
  }

  res.json({ secret: sorteio_secret, commit: sorteio_commit });
});




/*     - Público -    */

/**
 * Retorna dados da Públicos da Rifa  
 */
router.get('/public/:id', async (req, res) => {
  const rifaId = req.params.id;
  const token = req.headers.authorization?.split(' ')[1];

  let preview = false; // inicializa como false
  let userId;

  // Tenta decodificar o token se houver
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.userId;
    } catch (err) {
      // token inválido ou expirado → apenas ignora, continua como visitante
      console.warn('Token inválido ou expirado para preview');
    }
  }

  try {
    // Busca a rifa e já verifica se pertence ao usuário logado
    const result = await pool.query('SELECT * FROM rifas WHERE id = $1', [rifaId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Rifa não encontrada' });
    }

    const rifa = result.rows[0];

    // Buscar prêmios relacionados
    const premiosResult = await pool.query(
        'SELECT descricao FROM premios WHERE rifa_id = $1',
        [rifaId]
    );

    // Adicionar array de prêmios no objeto da rifa
    rifa.premios = premiosResult.rows.map(row => row.descricao);    

    // Se houver token e o usuário for dono, libera preview
    if (userId && rifa.usuario_id === userId) {
      preview = true;
    }

    // Bloqueia se não estiver ativa e não for preview
    if (rifa.status === 'Rascunho' && !preview) {
      return res.status(403).json({ message: 'Rifa ainda não foi publicada' });
    }

    // Retorna a rifa
    res.json(rifa);
  } catch (error) {
    console.error(error);
    res.status(500).send('Erro ao buscar a rifa');
  }
});



router.get('/public/:id/numeros', async (req, res) => {
    const rifaId = req.params.id
    try {
        // Seleciona todos os números da rifa
        const result = await pool.query(
            'SELECT * FROM numeros WHERE rifa_id = $1 ORDER BY numero ASC',
            [rifaId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao buscar números da rifa');
    }
});

router.get('/public/:id/sorteio', async (req, res) => {
    const rifaId = req.params.id
    try {
        // Seleciona todos os números da rifa
        const result = await pool.query(
           `SELECT p.descricao as premio, s.numero_ganhador, s.nome_ganhador, s.data
            FROM sorteios s
            INNER JOIN premios p
                ON p.id = s.premio_id
            WHERE s.rifa_id = $1`,
            [rifaId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao dados do sorteio');
    }
});

module.exports = router;
