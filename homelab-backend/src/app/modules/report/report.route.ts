import express from 'express';
import { ReportValidation } from './report.validation';
import { ReportController } from './report.controller';
import auth from '../../middlewares/auth';
import { ENUM_USER_ROLE } from '../../../enums/user';
import validateRequest from '../../middlewares/validateRequest';
import { ReportUploader } from '../../../helpers/ReportUploader';
import { cleanUpOldReports } from '../../../shared/utils/reportCleanup';

const router = express.Router();

router.post(
  '/report-cleanup',
  auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  async (req, res) => {
    try {
      const result = cleanUpOldReports();
      res.status(200).json({
        success: true,
        message: 'Cleanup executed',
        result: {
          ...result,
          currentTime: new Date().toISOString(),
          oneMonthAgo: new Date(
            Date.now() - 30 * 24 * 60 * 60 * 1000,
          ).toISOString(),
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Cleanup failed',
        error: error?.message,
      });
    }
  },
);

router.post(
  '/create-report',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.SUPER_ADMIN,
  ),
  ReportUploader.upload.single('report'),
  validateRequest(ReportValidation.createReportZodSchema),
  ReportController.createReport,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.PATIENT,
    ENUM_USER_ROLE.HOSPITAL,
  ),
  ReportController.getSingleReport,
);

router.delete(
  '/:id',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.SUPER_ADMIN,
  ),
  ReportController.deleteReport,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.PATIENT,
    ENUM_USER_ROLE.HOSPITAL,
  ),
  ReportController.getAllReports,
);

export const ReportRoutes = router;
