const mysql = require('mysql2/promise');
const dBase = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    charset: 'utf8mb4',
});

async function verifierconnexion() {
    try {
            await dBase.query('SELECT 1');
            console.log(`Base de donne connecter`) ;           
        } catch (error) {
            console.error( 'connexion a la base de donne echoue: ', error);
        }
}
module.exports={db: dBase ,verifierconnexion};
