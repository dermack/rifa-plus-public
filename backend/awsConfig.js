// awsConfig.js (NOVO ARQUIVO)

// Importações V3: O S3Client é o equivalente ao 'new AWS.S3()' da V2
const { S3Client } = require('@aws-sdk/client-s3'); 

// 1. Configurar e instanciar o cliente S3 V3
// A V3 automaticamente busca as credenciais das variáveis de ambiente!
const s3Client = new S3Client({ 
    region: process.env.AWS_REGION // Apenas a região é necessária explicitamente
});

module.exports = {
    s3Client // Exporta a nova instância do cliente S3
};