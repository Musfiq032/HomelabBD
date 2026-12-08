import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { ServiceGroupController } from './serviceGroup.controller';
import { ServiceGroupValidation } from './serviceGroup.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { limiter } from '../../../shared/limiter';

const router = express.Router();

router.post(
  '/create-service-group',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(ServiceGroupValidation.createServiceGroupZodSchema),
  ServiceGroupController.createServiceGroup,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  ServiceGroupController.getSingleServiceGroup,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(ServiceGroupValidation.updateServiceGroupZodSchema),
  ServiceGroupController.updateServiceGroup,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  ServiceGroupController.deleteServiceGroup,
);

router.get('/', limiter(10), ServiceGroupController.getAllServiceGroups);

export const ServiceGroupRoutes = router;
