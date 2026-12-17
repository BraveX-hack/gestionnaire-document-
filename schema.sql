CREATE DATABASE IF NOT EXISTS gestion_documents
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE gestion_documents;

CREATE TABLE IF NOT EXISTS users (

    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    email VARCHAR(255) NOT NULL UNIQUE,

    password VARCHAR(255) NOT NULL,

    role ENUM('utilisateur', 'admin', 'super_admin') NOT NULL DEFAULT 'utilisateur',

    actif TINYINT(1) NOT NULL DEFAULT 1,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

) ENGINE=InnoDB;


CREATE TABLE IF NOT EXISTS documents (

    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    titre VARCHAR(255) NOT NULL,

    description TEXT NULL,

    date_soumission DATE NOT NULL,

    duree INT UNSIGNED NOT NULL,

    fichier VARCHAR(500) NULL,

    user_id INT UNSIGNED NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_documents_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_duree
        CHECK (duree > 0),

    INDEX idx_user_id (user_id)

) ENGINE=InnoDB;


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