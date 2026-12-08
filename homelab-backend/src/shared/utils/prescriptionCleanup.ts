import fs from 'fs';
import path from 'path';
import { logger } from '../logger';

// Make sure this matches exactly the place where Multer is writing:
const PRESCRIPTION_UPLOAD_DIR = path.resolve(
  'public',
  'uploads',
  'prescription',
);

export const cleanUpOldPrescriptions = (): {
  deletedCount: number;
  totalFiles: number;
} => {
  let deletedCount = 0;

  // 1) Ensure the directory exists.
  if (!fs.existsSync(PRESCRIPTION_UPLOAD_DIR)) {
    logger.info('Prescription directory not found. Skipping cleanup.');
    return { deletedCount: 0, totalFiles: 0 };
  }

  // 2) Figure out the cutoff: "one month ago from right now"
  const now = new Date();
  const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days in milliseconds

  // 3) Read & iterate
  const files = fs.readdirSync(PRESCRIPTION_UPLOAD_DIR);

  files.forEach(fileName => {
    const filePath = path.resolve(PRESCRIPTION_UPLOAD_DIR, fileName);

    try {
      const stats = fs.statSync(filePath);
      const fileTime = stats.mtime; // or .birthtime on some systems

      // 4) If last‐modified is older than oneMonthAgo → delete
      if (fileTime < oneMonthAgo) {
        fs.unlinkSync(filePath);
        deletedCount++;
        logger.info(
          `Deleted ${fileName} (last modified: ${fileTime.toISOString()})`,
        );
      }
    } catch (err) {
      logger.error(`Failed to process ${fileName}:`, err);
    }
  });

  logger.info(
    `Cleanup prescription complete. Deleted ${deletedCount} out of ${files.length} files.`,
  );
  return { deletedCount, totalFiles: files.length };
};
