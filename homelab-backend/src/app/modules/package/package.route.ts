import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { PackageController } from './package.controller';
import { PackageValidation } from './package.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { PackageUploadHelper } from '../../../helpers/PackageUploadHelper';
import { limiter } from '../../../shared/limiter';

const router = express.Router();

router.post(
  '/create-package',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  PackageUploadHelper.upload.single('package'),
  validateRequest(PackageValidation.createPackageZodSchema),
  PackageController.createPackage,
);

router.get('/:id', limiter(10), PackageController.getSinglePackage);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  PackageUploadHelper.upload.single('package'),
  validateRequest(PackageValidation.updatePackageZodSchema),
  PackageController.updatePackage,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  PackageController.deletePackage,
);

router.get('/', limiter(10), PackageController.getAllPackages);

export const PackageRoutes = router;
