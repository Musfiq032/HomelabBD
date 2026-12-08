import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { ServiceDivisionController } from './serviceDivision.controller';
import { ServiceDivisionValidation } from './serviceDivision.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { limiter } from '../../../shared/limiter';

const router = express.Router();

router.post(
  '/create-service-division',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(ServiceDivisionValidation.createServiceDivisionZodSchema),
  ServiceDivisionController.createServiceDivision,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  ServiceDivisionController.getSingleServiceDivision,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(ServiceDivisionValidation.updateServiceDivisionZodSchema),
  ServiceDivisionController.updateServiceDivision,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  ServiceDivisionController.deleteServiceDivision,
);

router.get('/', limiter(10), ServiceDivisionController.getAllServiceDivisions);

export const ServiceDivisionRoutes = router;
