import express from 'express';
import { ENUM_USER_ROLE } from '../../../../enums/user';
import auth from '../../../middlewares/auth';
import validateRequest from '../../../middlewares/validateRequest';
import { SalaryIncrementValidation } from './salaryIncrement.validation';
import { SalaryIncrementController } from './salaryIncrement.controller';

const router = express.Router();

router.post(
  '/create-increment',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  validateRequest(SalaryIncrementValidation.createSalaryIncrementZodSchema),
  SalaryIncrementController.createSalaryIncrement,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  SalaryIncrementController.getSingleSalaryIncrement,
);

router.patch(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  validateRequest(SalaryIncrementValidation.updateSalaryIncrementZodSchema),
  SalaryIncrementController.updateSalaryIncrement,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  SalaryIncrementController.deleteSalaryIncrement,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  SalaryIncrementController.getAllSalaryIncrements,
);

export const SalaryIncrementRoutes = router;
