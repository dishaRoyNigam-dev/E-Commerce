import multer from 'multer';
import ApiError from '../utils/ApiError.js';

export const uploadImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) => {
    if (/image\/(jpeg|jpg|png|webp)/.test(file.mimetype)) cb(null, true);
    else cb(new ApiError(400, 'Only JPEG, PNG, WebP images allowed'));
  },
}).array('images', 5);