require('dotenv').config();
const readline = require('readline');
const bcrypt = require('bcryptjs');
const { db } = require('../../config/db');

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_MOT_DE_PASSE = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,72}$/;

function demander(question, masque = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
    if (masque && process.stdin.isTTY) {
      rl._writeToOutput = (texte) => {
        rl.output.write(texte.includes(question) ? texte : '*'.repeat(texte.length ? 1 : 0));
      };
    }
    rl.question(question, (reponse) => {
      rl.close();
      if (masque && process.stdin.isTTY) process.stdout.write('\n');
      resolve(reponse);
    });
  });
}

async function journaliser(user, detail) {
  await db.execute(
    "INSERT INTO journal_activite (user_id, email, action, detail) VALUES (?, ?, 'role', ?)",
    [user.id, user.email, detail]
  );
}

async function main() {
  const email = String(process.argv[2] || '').trim().toLowerCase();
  if (!REGEX_EMAIL.test(email)) {
    console.error('Indiquez une adresse e-mail valide.');
    console.error('Usage : npm run creer-super-admin -- patron@exemple.com');
    process.exitCode = 1;
    return;
  }

  await db.execute('SELECT 1 FROM journal_activite LIMIT 1');

  const [supers] = await db.execute("SELECT id, email FROM users WHERE role = 'super_admin'");
  if (supers.length > 0) {
    if (supers[0].email === email) console.log(`${email} est déjà le super-administrateur. Rien à faire.`);
    else {
      console.error(`Refusé : un super-administrateur existe déjà (${supers[0].email}). Un seul est autorisé.`);
      process.exitCode = 1;
    }
    return;
  }

  const [existants] = await db.execute('SELECT id, email FROM users WHERE email = ?', [email]);
  if (existants.length > 0) {
    await db.execute("UPDATE users SET role = 'super_admin', actif = 1 WHERE id = ?", [existants[0].id]);
    await journaliser(existants[0], `${email} promu super-administrateur (script)`);
    console.log(`Le compte existant ${email} est maintenant super-administrateur.`);
    return;
  }

  const motDePasse = await demander('Mot de passe du super-administrateur : ', true);
  if (!REGEX_MOT_DE_PASSE.test(motDePasse)) {
    console.error('Mot de passe refusé : 8 à 72 caractères, avec une majuscule, une minuscule, un chiffre et un caractère spécial.');
    process.exitCode = 1;
    return;
  }
  if (process.stdin.isTTY) {
    const confirmation = await demander('Confirmez le mot de passe : ', true);
    if (confirmation !== motDePasse) {
      console.error('Les deux mots de passe ne correspondent pas.');
      process.exitCode = 1;
      return;
    }
  }

  const hash = await bcrypt.hash(motDePasse, 12);
  const [resultat] = await db.execute(
    "INSERT INTO users (email, password, role) VALUES (?, ?, 'super_admin')",
    [email, hash]
  );
  await journaliser({ id: resultat.insertId, email }, `${email} créé super-administrateur (script)`);
  console.log(`Super-administrateur créé : ${email}. Connectez-vous sur /auth/login.`);
}

main()
  .catch((err) => {
    console.error('Erreur :', err.code === 'ER_NO_SUCH_TABLE'
      ? 'la table journal_activite n\'existe pas. Exécutez migration-roles.sql (base existante) ou schema.sql (nouvelle base).'
      : err.code === 'ER_BAD_FIELD_ERROR'
        ? 'la colonne actif n\'existe pas. Exécutez migration-roles.sql.'
        : err.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());