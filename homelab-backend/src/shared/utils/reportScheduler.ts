import cron from 'node-cron';
import { cleanUpOldReports } from './reportCleanup';
import { logger } from '../logger';

// Run every day at 3 AM
export const startReportCleanupSchedule = () => {
  cron.schedule('0 3 * * *', () => {
    logger.info('⏰ Running scheduled report cleanup job...');
    const result = cleanUpOldReports();
    logger.info(
      `🧹 Cleanup report result: Deleted ${result.deletedCount} files out of ${result.totalFiles}`,
    );
  });
};
