import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { OrderValidation } from './order.validation';
import { OrderController } from './order.controller';
import { limiter } from '../../../shared/limiter';

const router = express.Router();

router.post(
  '/create-order',
  limiter(5),
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.PATIENT,
    ENUM_USER_ROLE.HOSPITAL,
    ENUM_USER_ROLE.PROVIDER,
  ),
  validateRequest(OrderValidation.createOrderZodSchema),
  OrderController.createOrder,
);

router.post(
  '/my-reports',
  limiter(10),
  validateRequest(OrderValidation.getMyReportsZodSchema),
  OrderController.getMyReports,
);

router.patch(
  '/refund/:id',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.SUPER_ADMIN,
  ),
  validateRequest(OrderValidation.refundOrderZodSchema),
  OrderController.refundOrder,
);

router.patch(
  '/due-collection/:id',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.SUPER_ADMIN,
  ),
  validateRequest(OrderValidation.dueCollectionOrderZodSchema),
  OrderController.dueCollection,
);

router.get(
  '/my-order',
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
    ENUM_USER_ROLE.PROVIDER,
  ),
  OrderController.getMyOrders,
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
    ENUM_USER_ROLE.PROVIDER,
  ),
  OrderController.getSingleOrder,
);

router.patch(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  validateRequest(OrderValidation.updateOrderZodSchema),
  OrderController.updateOrder,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  OrderController.deleteOrder,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
  ),
  OrderController.getAllOrders,
);

export const OrderRoutes = router;
