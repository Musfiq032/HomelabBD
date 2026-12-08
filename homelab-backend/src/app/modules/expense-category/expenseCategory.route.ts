import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { ExpenseCategoryController } from './expenseCategory.controller';
import { ExpenseCategoryValidation } from './expenseCategory.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';

const router = express.Router();

router.post(
  '/create-expense-category',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(ExpenseCategoryValidation.createExpenseCategoryZodSchema),
  ExpenseCategoryController.createExpenseCategory,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  ExpenseCategoryController.getSingleExpenseCategory,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(ExpenseCategoryValidation.updateExpenseCategoryZodSchema),
  ExpenseCategoryController.updateExpenseCategory,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  ExpenseCategoryController.deleteExpenseCategory,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.PROVIDER,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  ExpenseCategoryController.getAllExpenseCategories,
);

export const ExpenseCategoryRoutes = router;
