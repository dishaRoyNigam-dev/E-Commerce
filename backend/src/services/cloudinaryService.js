import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import env from '../config/env.js';

const hasCloudinary = Boolean(
  env.CLOUDINARY.cloudName && env.CLOUDINARY.apiKey && env.CLOUDINARY.apiSecret
);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY.cloudName,
    api_key: env.CLOUDINARY.apiKey,
    api_secret: env.CLOUDINARY.apiSecret,
  });
}

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export const uploadBuffer = async (buffer, folder = 'ecommerce/products', mimetype = 'image/jpeg') => {
  if (hasCloudinary) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image', transformation: [{ width: 800, crop: 'limit' }] },
        (err, result) => (err ? reject(err) : resolve(result))
      );
      stream.end(buffer);
    });
  }

  // Local disk fallback when Cloudinary credentials are not configured
  const ext = MIME_TO_EXT[mimetype] || '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const uploadDir = path.resolve('uploads', 'products');
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), buffer);

  return {
    secure_url: `http://localhost:${env.PORT}/uploads/products/${filename}`,
    public_id: null,
  };
};

export const deleteImage = async (publicId) => {
  if (!publicId || !hasCloudinary) return;
  return cloudinary.uploader.destroy(publicId);
};
