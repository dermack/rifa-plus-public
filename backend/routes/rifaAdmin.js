const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth'); // middleware que valida o token
const RifaController = require('../controllers/RifaController');

// Aplica o middleware para todas as rotas abaixo
router.use(authMiddleware);

// GET - Pega detalhes da rifa (apenas do dono)
router.get('/:rifaId', RifaController.getRifaDetalhes);

// GET - Pega todos os números com status (vendido, reservado, disponível)
router.get('/:rifaId/numeros', RifaController.getNumerosDaRifa);

// PUT - Atualiza status de um número (ex: confirmar pagamento)
router.put('/:rifaId/numero/:numeroId', RifaController.atualizarStatusNumero);

// PUT - Atualiza dados da rifa (ex: nome, descrição, imagem)
router.put('/:rifaId', RifaController.atualizarRifa);

module.exports = router;
