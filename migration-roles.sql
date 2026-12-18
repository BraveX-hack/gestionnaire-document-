    USE gestion_documents;

    ALTER TABLE users
        MODIFY role ENUM('utilisateur', 'admin', 'super_admin') NOT NULL DEFAULT 'utilisateur';

    ALTER TABLE users
        ADD COLUMN actif TINYINT(1) NOT NULL DEFAULT 1 AFTER role;

    CREATE TABLE IF NOT EXISTS journal_activite (

        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

        user_id INT UNSIGNED NULL,

        email VARCHAR(255) NOT NULL,

        action VARCHAR(50) NOT NULL,

        detail VARCHAR(500) NULL,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT fk_journal_user
            FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE SET NULL,

        INDEX idx_journal_created (created_at)

    ) ENGINE=InnoDB;