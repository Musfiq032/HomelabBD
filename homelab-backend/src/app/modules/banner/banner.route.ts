import { BannerUploadHelper } from './../../../helpers/BannerUploadHelper';
import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { BannerController } from './banner.controller';
import { BannerValidation } from './banner.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';

const router = express.Router();

router.post(
  '/create-banner',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  BannerUploadHelper.upload.single('banner'),
  validateRequest(BannerValidation.createBannerZodSchema),
  BannerController.createBanner,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  BannerController.getSingleBanner,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  BannerUploadHelper.upload.single('banner'),
  validateRequest(BannerValidation.updateBannerZodSchema),
  BannerController.updateBanner,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  BannerController.deleteBanner,
);

router.get('/', BannerController.getAllBanners);

export const BannerRoutes = router;
