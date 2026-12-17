
const multer = require("multer");
const path = require("node:path");
const fs = require("node:fs");
const dossierUploads = path.join(__dirname, "../../uploads");
fs.mkdirSync(dossierUploads, { recursive: true });
const storageConfig = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, dossierUploads);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname.replace(/[^\w.\-]/g, "_"));
    }
});
const fileFilterConfig = (req, file, cb) => {
    if (
        file.mimetype === "image/jpeg" ||
        file.mimetype === "image/png" ||
        file.mimetype === "application/pdf"
    ) {
        cb(null, true);
    } else {
        cb(new Error("Format de fichier non autorisé"));
    }
};
const upload = multer({
    storage: storageConfig,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: fileFilterConfig
});
module.exports = upload;

