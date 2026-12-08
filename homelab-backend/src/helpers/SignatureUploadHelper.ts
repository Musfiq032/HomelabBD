import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import * as fs from 'fs';
import { ICloudinaryResponse, IUploadFile } from '../interfaces/file';
import config from '../config';
import path from 'path';

// Cloudinary Configuration
cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Update the path to store uploaded files in public/uploads/signature
    const uploadPath = path.join(
      __dirname,
      '..',
      '..',
      'public',
      'uploads',
      'signature',
    );

    // Ensure the directory exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  },
});

// Multer Upload Configuration
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const supportedFormats =
      /svg|png|jpg|jpeg|webp|gif|SVG|PNG|JPG|JPEG|WEBP|GIF/;
    const extension = path.extname(file.originalname);

    if (supportedFormats.test(extension)) {
      cb(null, true);
    } else {
      cb(new Error('Image must be a svg/png/jpg/jpeg/webp/gif format'));
    }
  },
  limits: {
    fileSize: 3 * 1024 * 1024, // 3MB
  },
});

// Function to Upload File to Cloudinary
const uploadToCloudinary = async (
  file: IUploadFile,
): Promise<ICloudinaryResponse | undefined> => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      file.path,
      (error: Error, result: ICloudinaryResponse) => {
        // Delete the local file after upload
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }

        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      },
    );
  });
};

export const SignatureUploadHelper = {
  uploadToCloudinary,
  upload,
};
