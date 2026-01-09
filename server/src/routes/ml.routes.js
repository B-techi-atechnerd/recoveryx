const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure storage for models
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/models/';
        // Ensure dir exists
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Keep original name but prepend timestamp to avoid overwrites
        cb(null, Date.now() + '-' + file.originalname);
    }
});

// Filter for .pkl and .h5 files
const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.pkl' || ext === '.h5') {
        cb(null, true);
    } else {
        cb(new Error('Only .pkl and .h5 files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 100 * 1024 * 1024 // Limit to 100MB
    }
});

// POST /api/ml/upload
router.post('/upload', upload.single('modelFile'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded or invalid file type' });
    }

    res.json({
        message: 'Model uploaded successfully',
        filename: req.file.filename,
        path: req.file.path,
        originalname: req.file.originalname,
        size: req.file.size
    });
});

module.exports = router;
