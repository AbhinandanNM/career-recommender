const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDir = 'uploads';
const avatarDir = 'uploads/avatars';
const postDir = 'uploads/posts';

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
if (!fs.existsSync(avatarDir)) fs.mkdirSync(avatarDir);
if (!fs.existsSync(postDir)) fs.mkdirSync(postDir);

// Storage configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (req.path.includes('avatar') || req.baseUrl.includes('auth')) {
            cb(null, avatarDir);
        } else {
            cb(null, postDir);
        }
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    // Allowed extensions
    const filetypes = /jpeg|jpg|png|webp|mp4|webm/;
    // Check extension
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    // Check mime
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Error: Media type not supported! Allowed: Images (jpg, png, webp) & Videos (mp4, webm)'));
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit for videos particularly
    fileFilter: fileFilter
});

module.exports = upload;
