const express = require('express');
const multer = require('multer');
const path = require('path');
const pool = require('../db');  // ajuste o caminho se necessário
const jwt = require('jsonwebtoken');

const router = express.Router();


//-------------------------------------
// Busca números da Rifa
//-------------------------------------
router.get('/:id/numeros', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'SELECT numero, status FROM numeros WHERE rifa_id = $1 ORDER BY numero',
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar números da rifa:', error);
    res.status(500).json({ message: 'Erro ao buscar números' });
  }
});

//-------------------------------------
// Retorna dados da rifa selecionada
//-------------------------------------
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('SELECT * FROM rifas WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Rifa não encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar rifa por ID:', error);
    res.status(500).json({ message: 'Erro ao buscar rifa' });
  }
});



module.exports = router;