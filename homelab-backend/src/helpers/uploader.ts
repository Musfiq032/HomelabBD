import { v2 as cloudinary } from 'cloudinary';
import { log } from 'console';

interface ICloudinaryUploadOptions {
  allowedMimeTypes?: string[]; // Allowed file types (e.g., ['image/jpeg', 'image/png'])
  maxFileSize?: number; // Max file size in bytes (e.g., 2MB = 2 * 1024 * 1024)
  folder?: string; // Cloudinary folder for upload
}

interface ICloudinaryUploadResult {
  url: string;
  publicId: string;
}

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

// Function to upload a file to Cloudinary with validation
export const uploadToCloudinary = async (
  file: Express.Multer.File,
  options: ICloudinaryUploadOptions = {},
): Promise<ICloudinaryUploadResult> => {
  const {
    allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'],
    maxFileSize = 2 * 1024 * 1024, // Default: 2MB
    folder = 'uploads',
  } = options;

  // Validate file type
  if (!allowedMimeTypes.includes(file.mimetype)) {
    throw new Error(
      `Invalid file type. Allowed types are: ${allowedMimeTypes.join(', ')}`,
    );
  }

  // Validate file size
  if (file.size > maxFileSize) {
    throw new Error(
      `File size exceeds the limit of ${maxFileSize / (1024 * 1024)}MB`,
    );
  }

  // Upload to Cloudinary
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({
            url: result?.secure_url!,
            publicId: result?.public_id!,
          });
        }
      },
    );

    uploadStream.end(file.buffer); // Upload file buffer directly
  });
};

export const deleteFromCloudinary = async (publicId: string) => {
  return new Promise<void>((resolve, reject) => {
    cloudinary.uploader.destroy(publicId, (error, result) => {
      if (error) {
        reject(error); // Reject if error occurs
      } else {
        if (result && result.result === 'ok') {
          resolve();
        } else {
          reject('Failed to delete image from Cloudinary');
        }
      }
    });
  });
};
