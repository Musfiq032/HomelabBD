import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { ReportDispatchController } from './reportDispatch.controller';
import { ReportDispatchValidation } from './reportDispatch.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';

const router = express.Router();

router.post(
  '/create-report-dispatch',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.PROVIDER,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
  ),
  validateRequest(
    ReportDispatchValidation.createReportDispatchZodSchema,
  ),
  ReportDispatchController.createReportDispatch,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.PROVIDER,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
  ),
  ReportDispatchController.getSingleReportDispatch,
);

router.patch(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
     ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.PROVIDER,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
  ),
  validateRequest(
    ReportDispatchValidation.updateReportDispatchZodSchema,
  ),
  ReportDispatchController.updateReportDispatch,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  ReportDispatchController.deleteReportDispatch,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
     ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.PROVIDER,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
  ),
  ReportDispatchController.getAllReportsDispatch,
);

export const ReportDispatchRoutes = router;
