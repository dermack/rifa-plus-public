const { s3Client } = require('../awsConfig');
const multer = require('multer');
const multerS3 = require('multer-s3');


const uploadS3 = multer({
    storage: multerS3({
        s3: s3Client, // <--- Usa o S3Client V3 importado
        bucket: process.env.AWS_BUCKET_NAME,
        contentType: multerS3.AUTO_CONTENT_TYPE,
        //acl: 'public-read', 
        metadata: function (req, file, cb) {
            cb(null, {fieldName: file.fieldname});
        },
        key: function (req, file, cb) {
            const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null, `rifas/${uniqueName}`);
        }
    }),
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Formato de arquivo não suportado. Apenas imagens são permitidas.'), false);
        }
    }
});

// Exporta o middleware para ser usado nas rotas
module.exports = uploadS3;