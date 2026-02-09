const express = require('express');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { OAuth2Client } = require('google-auth-library');
const { sendMail } = require('../mail/mail.service');


const router = express.Router();
const FRONT_URL = process.env.FRONT_URL;

// Cadastro
router.post('/register', async (req, res) => {
    const { nome, email, senha } = req.body;
    const dbClient = await pool.connect();

    try {
        await dbClient.query('BEGIN'); // inicia transação

        const senhaHash = await bcrypt.hash(senha, 10);
        const userInfo = await findOrCreateUser(email, nome, senhaHash, false, dbClient);  // busca ou criar novo usuário

        if (!userInfo.isNew) {
          await dbClient.query('ROLLBACK'); 
          return res.status(409).send('USER_ALREADY_EXISTS');
        }

        // Gerar token
        const token = await createToken(userInfo.user.id, 'Confirmar email', 60, dbClient);

        // Enviar email
        await sendMail({
          to: email,
          subject: "Bem-vindo(a)! Confirme seu e-mail",
          template: 'confirm_email',
          variables: {
              name: nome,
              url: FRONT_URL,
              token: token
          }
        });
        
        const jwtToken = jwt.sign({ userId: userInfo.user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        await dbClient.query('COMMIT'); 

        res.json({ token: jwtToken, user: {id: userInfo.user.id, nome: userInfo.user.nome, email: userInfo.user.email} });
    } catch (error) {
        console.error(error);
        await dbClient.query('ROLLBACK'); 
        res.status(500).send('Erro ao registrar usuário');
    } finally {
        dbClient.release();
    }
});


// 🔒 Verificar e-mail
router.post('/verify-email', async (req, res) => {
    const {token} = req.body;

    const result = await pool.query(
      "SELECT * FROM verification_tokens WHERE token = $1",
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Token inválido" });
    }

    const resToken = result.rows[0];

    if (new Date() > new Date(resToken.expires_at)) {
      await pool.query(
        "DELETE FROM verification_tokens WHERE token = $1",
        [token]
      );
      return res.status(400).json({ error: "Token expirado" });
    }

    try {
      // Token válido - atualiza user
      await pool.query(
        "UPDATE usuarios SET verified = true WHERE id = $1",
        [resToken.user_id]
      );

      // Deleta token utilizado
      await pool.query(
        "DELETE FROM verification_tokens WHERE token = $1",
        [token]
      );
      
    } catch (error) {
      console.error('Erro verificar e-mail:', error);
      return res.status(401).json({ success: false, message: 'Erro verificar e-mail' });  
    }

    return res.json({ success: true });
});


// 🔒 Reenviar e-mail verificação
router.post('/resend-verify', async (req, res) => {
    const { userID, nome, email } = req.body;
    let finalUserID = userID;
    let userName = nome;

    if (!userID) {
      const result = await pool.query(
        "SELECT id, nome, verified FROM usuarios WHERE email = $1",
        [email]
      );

      if (result.rows.length > 0) {
        finalUserID = result.rows[0].id;
        userName    = result.rows[0].nome;

        // Fazer validação pra ver se já foi ativo a conta
        if (result.rows[0].verified) {
          return res.json({ success: true, message: "Sua conta já foi verificada." });
        }
      }
    }

    try {
      // Gerar token
      const token = await createToken(finalUserID, 'Confirmar email', 60, pool);

      // Enviar email
      await sendMail({
        to: email,
        subject: "Bem-vindo(a)! Confirme seu e-mail",
        template: 'confirm_email',
        variables: {
            name: userName,
            url: FRONT_URL,
            token: token
        }
      });
    } catch (error) {
      console.error('Erro verificar e-mail:', error);
      return res.status(401).json({ success: false, message: 'Erro ao enviar e-mail de verificação' });
    }
    
    return res.json({ success: true, message: "Link reenviado com sucesso. Verifique seu e-mail."  });
});


router.post("/password/request", async (req, res) => {
  const { email } = req.body;

  // 🔒 Resposta genérica
  const genericResponse = {
    message: "Se este email estiver cadastrado, você receberá instruções para criar ou redefinir a senha."
  };

  try {
    const result = await pool.query(
      "SELECT * FROM usuarios WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.json(genericResponse);
    }
    const user = result.rows[0];

    // Gerar token
    const token = await createToken(user.id, 'Definir Senha', 30, pool);

    // Enviar email
    await sendMail({
      to: user.email,
      subject: "Criar/Redefinir sua senha",
      template: 'reset_password',
      variables: {
          url: FRONT_URL,
          token: token
      }
    });

    return res.json(genericResponse);

  } catch (err) {
    console.error(err);
    return res.json(genericResponse);
  }
});

///Validação Token google
const client = new OAuth2Client(process.env.CLIENT_ID);

async function verificarToken(token) {
    const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.CLIENT_ID,
    });
    const payload = ticket.getPayload();
    return payload;
}

// Rota de autenticação google
router.post('/auth/google', async (req, res) => {
    const { credential } = req.body;
    const dbClient = await pool.connect();

    try {
        await dbClient.query('BEGIN'); // inicia transação

        const userData = await verificarToken(credential);

        // No final da rota /auth/google, depois de verificar o token:
        const userInfo = await findOrCreateUser(userData.email, userData.name, null, true, dbClient);  // busca ou criar novo usuário
        const jwtToken = jwt.sign({ userId: userInfo.user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        if (userInfo.isNew) {
          // Gerar token
          const token = await createToken(userInfo.user.id, 'Definir Senha', 120, dbClient);

          // Enviar email
          await sendMail({
            to: userData.email,
            subject: "Bem-vindo(a) à RifaPlus! Defina sua senha para acessar sua conta",
            template: 'welcome_set_password',
            variables: {
                name: userInfo.user.nome,
                url: FRONT_URL,
                token: token
            }
          });
          
        }
        await dbClient.query('COMMIT');

        res.json({ token: jwtToken, user: {id: userInfo.user.id, nome: userInfo.user.nome, email: userInfo.user.email} });

    } catch (error) {
        console.error('Erro na autenticação com Google:', error);
        await dbClient.query('ROLLBACK');
        res.status(401).json({ success: false, message: 'Token inválido' });        
    } finally {
        dbClient.release();
    }
});


// Login
router.post('/login', async (req, res) => {
    const { email, senha } = req.body;

    try {
        const result = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);

        if (result.rows.length === 0) {
            return res.status(401).send('E-mail ou senha incorretos.');
        }
        const usuario = result.rows[0];

        if (!usuario.senha) {
            return res.status(401).send('PASSWORD_NOT_SET');
        }
        const senhaValida = await bcrypt.compare(senha, usuario.senha);

        if (!senhaValida) {
            return res.status(401).send('E-mail ou senha incorretos.');
        }
        const token = jwt.sign({ userId: usuario.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: {id: usuario.id, nome: usuario.nome, email: usuario.email} });

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao fazer login');
    }
});

/*--- Busca e Cria usuário ---*/
async function findOrCreateUser(email, name, senha, verified, dbClient) {    

    try {
        const result = await dbClient.query('SELECT * FROM usuarios WHERE email = $1', [email]);

        if (result.rows.length > 0) {
            // Usuário já existe
            return {user: result.rows[0], isNew: false};
        } else {

            // Criar novo usuário
            const newUser = await dbClient.query(
                'INSERT INTO usuarios (nome, email, senha, verified) VALUES ($1, $2, $3, $4) RETURNING *',
                [name, email, senha, verified]  // Senha vazia, pois veio do Google
            );

            return {user: newUser.rows[0], isNew: true};
        }
    } catch (error) {
        console.error('Erro ao buscar ou criar usuário:', error);
        throw error;
    }
}


async function createToken(userId, purpouse, duration, dbClient) {

    try {
      // Gerar token
      const token = crypto.randomBytes(32).toString("hex");
      const expires = new Date(Date.now() + 1000 * 60 * duration); // duration 30 = 30 minutos

      // Salvar no banco
      await dbClient.query(
        `INSERT INTO verification_tokens (user_id, token, purpose, expires_at) VALUES ($1, $2, $3, $4)`,
        [userId, token, purpouse, expires]
      );

      return token;
    } catch (error) {
        console.error('Erro ao buscar ou criar usuário:', error);
        throw error;
    }
}



/*--- Valida Token de Senha ---*/
router.get('/password/validate/:token', async (req, res) => {
  const { token } = req.params;

  const result = await pool.query(
    "SELECT * FROM verification_tokens WHERE token = $1",
    [token]
  );

  if (result.rows.length === 0) {
    return res.status(400).json({ error: "Token inválido" });
  }

  const resToken = result.rows[0];

  if (new Date() > new Date(resToken.expires_at)) {
    await pool.query(
      "DELETE FROM verification_tokens WHERE token = $1",
      [token]
    );

    return res.status(400).json({ error: "Token expirado" });
  }

  return res.json({ valid: true });
});



/*--- Altera/Cria Senha ---*/
router.post("/password/reset", async (req, res) => {
  const { token, senha } = req.body;

  const result = await pool.query(
    "SELECT * FROM verification_tokens WHERE token = $1",
    [token]
  );

  if (result.rows.length === 0) {
    return res.status(400).json({ error: "Token inválido" });
  }

  const resToken = result.rows[0];

  if (new Date() > new Date(resToken.expires_at)) {
    return res.status(400).json({ error: "Token expirado" });
  }

  const hashedPass = await bcrypt.hash(senha, 10);

  await pool.query(
    "UPDATE usuarios SET senha = $1 WHERE id = $2",
    [hashedPass, resToken.user_id]
  );

  await pool.query(
    "DELETE FROM verification_tokens WHERE token = $1",
    [token]
  );

  return res.json({ success: true });
});



module.exports = router;
