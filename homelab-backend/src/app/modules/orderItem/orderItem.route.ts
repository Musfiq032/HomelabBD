import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { OrderItemController } from './orderItem.controller';
import { OrderItemValidation } from './orderItem.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';

const router = express.Router();

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  OrderItemController.getSingleOrderItem,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(OrderItemValidation.updateOrderItemZodSchema),
  OrderItemController.updateOrderItem,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  OrderItemController.deleteOrderItem,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.SUPER_ADMIN,
  ),
  OrderItemController.getAllOrderItems,
);

export const OrderItemRoutes = router;
