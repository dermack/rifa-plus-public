const db = require('../db'); // ou seu arquivo de conexão ao banco

// Pega os detalhes da rifa, se o user for o dono
exports.getRifaDetalhes = async (req, res) => {
  const { rifaId } = req.params;
  const userId = req.userId;

  try {
    const result = await db.query(
      'SELECT * FROM rifas WHERE id = $1 AND usuario_id = $2',
      [rifaId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ message: 'Acesso negado ou rifa não encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar rifa', error });
  }
};

// Lista todos os números da rifa
exports.getNumerosDaRifa = async (req, res) => {
  const { rifaId } = req.params;
  const userId = req.userId;

  try {
    const rifa = await db.query(
      'SELECT * FROM rifas WHERE id = $1 AND usuario_id = $2',
      [rifaId, userId]
    );

    if (rifa.rows.length === 0) {
      return res.status(403).json({ message: 'Acesso negado à rifa' });
    }

    const numeros = await db.query(
      'SELECT * FROM numeros WHERE rifa_id = $1 ORDER BY numero ASC',
      [rifaId]
    );

    res.json(numeros.rows);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar números', error });
  }
};

// Atualiza status de um número (ex: de reservado para pago)
exports.atualizarStatusNumero = async (req, res) => {
  const { rifaId, numeroId } = req.params;
  const { status } = req.body; // novo status desejado
  const userId = req.userId;

  try {
    // Valida dono
    const rifa = await db.query(
      'SELECT * FROM rifas WHERE id = $1 AND usuario_id = $2',
      [rifaId, userId]
    );

    if (rifa.rows.length === 0) {
      return res.status(403).json({ message: 'Acesso negado à rifa' });
    }

    // Atualiza o número
    await db.query(
      'UPDATE numeros SET status = $1 WHERE id = $2 AND rifa_id = $3',
      [status, numeroId, rifaId]
    );

    res.json({ message: 'Status do número atualizado com sucesso' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao atualizar número', error });
  }
};

// Atualiza os dados da rifa (ex: título, descrição)
exports.atualizarRifa = async (req, res) => {
  const { rifaId } = req.params;
  const { titulo, descricao, preco, status } = req.body;
  const userId = req.userId;

  try {
    // Valida dono
    const rifa = await db.query(
      'SELECT * FROM rifas WHERE id = $1 AND usuario_id = $2',
      [rifaId, userId]
    );

    if (rifa.rows.length === 0) {
      return res.status(403).json({ message: 'Acesso negado à rifa' });
    }

    await db.query(
      'UPDATE rifas SET titulo = $1, descricao = $2, preco = $3, status = $4 WHERE id = $5',
      [titulo, descricao, preco, status, rifaId]
    );

    res.json({ message: 'Rifa atualizada com sucesso' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao atualizar rifa', error });
  }
};
