import express from 'express';
import { ENUM_USER_ROLE } from '../../../../enums/user';
import auth from '../../../middlewares/auth';
import validateRequest from '../../../middlewares/validateRequest';
import { BonusListValidation } from './bonusList.validation';
import { BonusListController } from './bonusList.controller';

const router = express.Router();

router.post(
  '/create-bonus-list',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  validateRequest(BonusListValidation.createBonusListZodSchema),
  BonusListController.createBonusList,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  BonusListController.getSingleBonusList,
);

router.patch(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  validateRequest(BonusListValidation.updateBonusListZodSchema),
  BonusListController.updateBonusList,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  BonusListController.deleteBonusList,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  BonusListController.getAllBonusLists,
);

export const BonusListRoutes = router;
