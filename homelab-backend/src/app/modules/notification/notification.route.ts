import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { NotificationValidation } from './notification.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { NotificationController } from './notification.controller';

const router = express.Router();

router.post(
  '/create-notification',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(NotificationValidation.createNotificationZodSchema),
  NotificationController.createNotification,
);

router.patch(
  '/mark-as-read/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.PATIENT,
    ENUM_USER_ROLE.HOSPITAL,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  NotificationController.markAsReadNotification,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  NotificationController.getSingleNotification,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(NotificationValidation.updateNotificationZodSchema),
  NotificationController.updateNotification,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  NotificationController.deleteNotification,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.PATIENT,
    ENUM_USER_ROLE.HOSPITAL,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  NotificationController.getAllNotifications,
);

export const NotificationRoutes = router;
