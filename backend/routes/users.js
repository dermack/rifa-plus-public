const express = require('express');
const pool = require('../db');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Middleware para verificar o token
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) return res.status(401).json({ message: 'Token não fornecido' });

  const token = authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Token malformado' });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ message: 'Token inválido ou expirado' });

    req.userId = decoded.userId; // salva o ID do usuário no request
    next();
  });
}

// Rota: GET /users/me
router.get('/me', verifyToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, nome, email, verified FROM usuarios WHERE id = $1', [
      req.userId,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    res.status(500).json({ message: 'Erro interno ao buscar usuário' });
  }
});

module.exports = router;
