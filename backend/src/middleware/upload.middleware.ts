// File: backend/src/middleware/upload.ts
// Subida de imágenes a una carpeta temporal; quien la usa debe borrar el archivo al terminar.

import multer from 'multer';
import os from 'os';
import { AppError } from '../utils/app-error';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif'];

const upload = multer({
    dest: os.tmpdir(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    fileFilter: (_req, file, callback) => {
        if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) return callback(null, true);
        callback(new AppError('Solo se permiten imágenes (JPG, PNG, WEBP, GIF, SVG o AVIF)', 400));
    },
});

export default upload;
