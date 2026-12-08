import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { PrescriptionController } from './prescription.controller';
import { PrescriptionValidation } from './prescription.validation';
import { PrescriptionUploadHelper } from '../../../helpers/prescriptionUploadHelper';
import { limiter } from '../../../shared/limiter';

const router = express.Router();

router.post(
  '/create-prescription',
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
  PrescriptionUploadHelper.upload.single('prescription'),
  validateRequest(PrescriptionValidation.createPrescriptionZodSchema),
  PrescriptionController.createPrescription,
);

router.post(
  '/resolved-prescription/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
  ),
  PrescriptionController.resolvedPrescription,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
  ),
  PrescriptionController.getSinglePrescription,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  PrescriptionUploadHelper.upload.single('prescription'),
  validateRequest(PrescriptionValidation.updatePrescriptionZodSchema),
  PrescriptionController.updatePrescription,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  PrescriptionController.deletePrescription,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
  ),
  PrescriptionController.getAllPrescriptions,
);

export const PrescriptionRoutes = router;
