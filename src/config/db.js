
const mysql = require('mysql2/promise');

const dBase = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    charset: 'utf8mb4',

    ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function verifierconnexion() {
    try {
        await dBase.query('SELECT 1');
        console.log('Connexion à TiDB Cloud réussie !');
    } catch (error) {
        console.error(
            'Connexion à la base de données échouée :',
            error.message
        );
    }
}

module.exports = {
    db: dBase,
    verifierconnexion
};
