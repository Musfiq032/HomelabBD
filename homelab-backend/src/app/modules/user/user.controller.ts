/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import { status as httpStatus } from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { IUser } from './user.interface';
import { UserService } from './user.service';

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await UserService.getAllUsers(
    filters.filters,
    filters.queries,
  );
  sendResponse<IUser[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Users retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleUser = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await UserService.getSingleUser(id);

  sendResponse<IUser>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User retrieved successfully!',
    data: result,
  });
});

const updateUser = catchAsync(async (req: Request, res: Response) => {
  if (req.body.role) {
    if (
      (['admin', 'super_admin'].includes(req.body.role) &&
        req.user?.role !== 'super_admin') ||
      (req.body.role !== 'patient' &&
        !['super_admin', 'admin'].includes(req.user?.role))
    ) {
      throw new Error(`You are not authorized to update ${req.body.role}`);
    }
  }

  const { id } = req.params;
  const user = req.user;

  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, referredBy, password, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;
  const result = await UserService.updateUser(user, id, updatedData);

  sendResponse<IUser>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User updated successfully!',
    data: result,
  });
});

const deleteUser = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await UserService.deleteUser(id);
  sendResponse<IUser>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User deleted successfully!',
    data: result,
  });
});

const getMyProfile = catchAsync(async (req: Request, res: Response) => {
  const id = req.user?._id;
  const result = await UserService.getMyProfile(id);

  sendResponse<IUser>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User retrieved successfully!',
    data: result,
  });
});

const updateMyProfile = catchAsync(async (req: Request, res: Response) => {
  const id = req.user?._id;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const {
    createdBy,
    updatedBy,
    referredBy,
    password,
    phone,
    role,
    status,
    area,
    permission,
    ...updatedData
  } = req.body;
  const result = await UserService.updateMyProfile(id, updatedData);

  sendResponse<IUser>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Profile updated successfully!',
    data: result,
  });
});

export const UserController = {
  getAllUsers,
  getSingleUser,
  updateUser,
  deleteUser,
  getMyProfile,
  updateMyProfile,
};
