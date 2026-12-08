import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { CouponController } from './coupon.controller';
import { CouponValidation } from './coupon.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';

const router = express.Router();

router.post(
  '/create-coupon',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(CouponValidation.createCouponZodSchema),
  CouponController.createCoupon,
);

router.post(
  '/apply-coupon',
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
  validateRequest(CouponValidation.applyCouponZodSchema),
  CouponController.applyCoupons,
);

router.get(
  '/available',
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
  CouponController.getAvailableCoupons,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  CouponController.getSingleCoupon,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(CouponValidation.updateCouponZodSchema),
  CouponController.updateCoupon,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  CouponController.deleteCoupon,
);

router.get(
  '/',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  CouponController.getAllCoupons,
);

export const CouponRoutes = router;
