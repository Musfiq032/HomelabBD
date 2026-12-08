import express from 'express';
import { ENUM_USER_ROLE } from '../../../../enums/user';
import auth from '../../../middlewares/auth';
import { EmployeeValidation } from './employee.validation';
import { EmployeeController } from './employee.controller';
import validateRequest from '../../../middlewares/validateRequest';
import { EmployeeUploadHelper } from '../../../../helpers/EmployeeUploadHelper';
import multer from 'multer';

const router = express.Router();

// Set up multer with memory storage
const upload = multer({ storage: multer.memoryStorage() });

router.post(
  '/create-employee',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  upload.single('employee'),
  validateRequest(EmployeeValidation.createEmployeeZodSchema),
  EmployeeController.createEmployee,
);

// // use it if upload locally
// router.post(
//   '/create-employee',
//   auth(
//     ENUM_USER_ROLE.SUPER_ADMIN,
//     ENUM_USER_ROLE.ADMIN,
//     ENUM_USER_ROLE.ACCOUNT_ADMIN,
//     ENUM_USER_ROLE.HR_ADMIN,
//   ),
//   EmployeeUploadHelper.upload.single('employee'),
//   validateRequest(EmployeeValidation.createEmployeeZodSchema),
//   EmployeeController.createEmployee,
// );

router.get(
  '/get-employee-by-department',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  EmployeeController.getTotalActiveEmployeesByDepartment,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  EmployeeController.getSingleEmployee,
);

router.patch(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  upload.single('employee'),
  validateRequest(EmployeeValidation.updateEmployeeZodSchema),
  EmployeeController.updateEmployee,
);

// // use it if upload locally
// router.patch(
//   '/:id',
//   auth(
//     ENUM_USER_ROLE.SUPER_ADMIN,
//     ENUM_USER_ROLE.ADMIN,
//     ENUM_USER_ROLE.ACCOUNT_ADMIN,
//     ENUM_USER_ROLE.HR_ADMIN,
//   ),
//   EmployeeUploadHelper.upload.single('employee'),
//   validateRequest(EmployeeValidation.updateEmployeeZodSchema),
//   EmployeeController.updateEmployee,
// );

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  EmployeeController.deleteEmployee,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  EmployeeController.getAllEmployees,
);

export const EmployeeRoutes = router;
