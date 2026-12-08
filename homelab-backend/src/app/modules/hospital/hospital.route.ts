import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { HospitalController } from './hospital.controller';
import { HospitalValidation } from './hospital.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { HospitalUploadHelper } from '../../../helpers/HospitalUploadHelper';

const router = express.Router();

router.post(
  '/create-hospital',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  HospitalUploadHelper.upload.single('hospital'),
  validateRequest(HospitalValidation.createHospitalZodSchema),
  HospitalController.createHospital,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  HospitalController.getSingleHospital,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  HospitalUploadHelper.upload.single('hospital'),
  validateRequest(HospitalValidation.updateHospitalZodSchema),
  HospitalController.updateHospital,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  HospitalController.deleteHospital,
);

router.get('/', HospitalController.getAllHospitals);

export const HospitalRoutes = router;
