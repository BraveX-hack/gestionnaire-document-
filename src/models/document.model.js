const { db } = require('../config/db');

async function listeDoc() {
 const [documents] = await db.execute('SELECT * FROM documents');
 return documents;
}
async function creerDoc(id_users, titre,description, date_soumission, durer, fichier) {
    const [result] = await db.execute(
        `INSERT INTO documents
        (user_id, titre,description, date_soumission, duree, fichier)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [id_users, titre,description || null, date_soumission, durer, fichier || null]
    );
    return result;
}
async function update(id, titre,description, date_soumission, durer, fichier) {
    const [documents] = await db.execute(
        `UPDATE documents 
         SET titre = ?, description = ?, date_soumission = ?, duree = ?, fichier = COALESCE(?, fichier)
         WHERE id = ?`,
        [titre,description || null, date_soumission, durer, fichier || null, id]
    );
  return documents;
}
async function supprimer(id) {
 const [documents] = await db.execute('DELETE FROM documents WHERE id = ?', [id]);
 return documents;
}
async function lire (id) {
 const [documents] = await db.execute('SELECT * FROM documents WHERE id = ?', [id]);
 return documents;
}

module.exports = { listeDoc, creerDoc,update,supprimer,lire};   