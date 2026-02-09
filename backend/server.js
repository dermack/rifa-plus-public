const express = require('express');
const cors = require('cors');
const path = require('path'); // <-- IMPORTANTE
const rifasRoutes = require('./routes/rifas');
const accountRoutes = require('./routes/account');
const rifasPublicas = require('./routes/rifasPublicas');
const userRoutes = require('./routes/users');
const numerosRoutes = require('./routes/numeros');


const app = express();
const PORT = 5000;

// Configurações globais
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Rotas
app.use('/rifas', rifasRoutes);
app.use('/account', accountRoutes);
app.use('/rifas', rifasPublicas);
app.use('/users', userRoutes);
app.use('/numeros', numerosRoutes);


// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});


app.get('/health-check', (req, res) => {
    // Retorna 200 OK para confirmar que o servidor está rodando
    res.status(200).send('Servidor Ativo'); 
});
