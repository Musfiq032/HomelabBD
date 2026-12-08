import cron from 'node-cron';
import { logger } from '../logger';
import { cleanUpOldPrescriptions } from './prescriptionCleanup';

// Run every day at 3:30 AM
export const startPrescriptiontCleanupSchedule = () => {
  cron.schedule('30 3 * * *', () => {
    logger.info('⏰ Running scheduled prescriptiont cleanup job...');
    const result = cleanUpOldPrescriptions()
    logger.info(
      `🧹 Cleanup prescription result: Deleted ${result.deletedCount} files out of ${result.totalFiles}`,
    ); 
  });
};
