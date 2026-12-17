const {db}=require('../config/db');

async function trouverId(id) {
  const [documents] = await db.execute('SELECT * FROM users WHERE id = ?', [id]);
  return documents;

  
}
async function trouverEmail(email) {
  const [documents] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
  return documents;

}
async function creerUser(email,password) {
  const [documents] = await db.execute('INSERT INTO users (email, password) VALUES (?,?)',[email,password]);
  return documents;
}

module.exports = { trouverId, trouverEmail, creerUser};
