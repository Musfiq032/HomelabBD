import multer from 'multer';
import * as fs from 'fs';
import path from 'path';

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Update the path to store uploaded files in public/uploads/report
    const uploadPath = path.resolve(__dirname, '../../public/uploads/report');

    // Ensure the directory exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const timestamp = now.getTime(); // Store the exact upload time
    
    const uniqueSuffix = Math.round(Math.random() * 1e9);
    const sanitizedFileName = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const extension = path.extname(sanitizedFileName);

    
    // Format: month-year-timestamp-randomextension
    cb(null, `${month}-${year}-${timestamp}-${uniqueSuffix}${extension}`);
  },
});

const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Multer Upload Configuration
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    // Check MIME type (more reliable than file extension)
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed (MIME type: application/pdf)'));
    }
  },
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

export const ReportUploader = {
  upload,
};
