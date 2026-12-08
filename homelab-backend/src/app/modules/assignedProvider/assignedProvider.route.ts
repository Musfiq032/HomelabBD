import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { AssignedProviderController } from './assignedProvider.controller';
import { AssignedProviderValidation } from './assignedProvider.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';

const router = express.Router();

router.get(
  '/get-total-provider-bill',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  AssignedProviderController.getTotalProviderBills,
);

router.post(
  '/create-assigned-provider',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  validateRequest(AssignedProviderValidation.createAssignedProviderZodSchema),
  AssignedProviderController.createAssignedProvider,
);

router.get(
  '/get-my-assigned-providers',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.PROVIDER,
  ),
  AssignedProviderController.getMyAssignedProviders,
);

router.patch(
  '/confirm-assigned-provider/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.PROVIDER,
  ),
  AssignedProviderController.confirmStatusAssignedProvider,
);

router.patch(
  '/complete-assigned-provider/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.PROVIDER,
  ),
  AssignedProviderController.completeAssignedProvider,
);

router.post(
  '/available-assigned-provider',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  validateRequest(
    AssignedProviderValidation.getAvailableAssignedProviderZodSchema,
  ),
  AssignedProviderController.getAvailableAssignedProvider,
);

router.patch(
  '/cancel-assigned-provider/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.PROVIDER,
  ),
  validateRequest(AssignedProviderValidation.calcelAssignedProviderZodSchema),
  AssignedProviderController.cancelAssignedProvider,
);

router.patch(
  '/pay-provider-bill/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
  ),
  validateRequest(AssignedProviderValidation.payProviderBillZodSchema),
  AssignedProviderController.payProviderBill,
);

router.patch(
  '/delete-provider-bill/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  AssignedProviderController.deletePaidProviderBill,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.PROVIDER,
  ),
  AssignedProviderController.getSingleAssignedProvider,
);

router.patch(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
  ),
  validateRequest(AssignedProviderValidation.updateAssignedProviderZodSchema),
  AssignedProviderController.updateAssignedProvider,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  AssignedProviderController.deleteAssignedProvider,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  AssignedProviderController.getAllAssignedProviders,
);

export const AssignedProviderRoutes = router;
