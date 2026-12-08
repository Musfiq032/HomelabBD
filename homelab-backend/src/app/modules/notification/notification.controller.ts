import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { NotificationService } from './notification.service';
import { INotification } from './notification.interface';
import { io } from '../../../server';

const createNotification = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;

  payload.createdBy = req.user?._id;

  const result = await NotificationService.createNotification(payload);

  if (io) {
    io.emit('notificationCreated', result);
  }

  sendResponse<INotification>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Notification create successfully!',
    data: result,
  });
});

const getAllNotifications = catchAsync(async (req: Request, res: Response) => {
  const filters = queryFilters(
    req.query as Record<string, string | undefined>,
    req,
  );
  const result = await NotificationService.getAllNotifications(
    filters.filters,
    filters.queries,
  );
  sendResponse<INotification[]>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Notification retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleNotification = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await NotificationService.getSingleNotification(id);

    sendResponse<INotification>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Notification retrieved successfully!',
      data: result,
    });
  },
);

const updateNotification = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { createdBy, ...updatedData } = req.body;
  updatedData.updatedBy = req.user?._id;
  const result = await NotificationService.updateNotification(id, updatedData);

  if (io) {
    io.emit('notificationCreated', result);
  }

  sendResponse<INotification>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Notification updated successfully!',
    data: result,
  });
});

const markAsReadNotification = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await NotificationService.markAsReadNotification(id);

    if (io) {
      io.emit('notificationCreated', result);
    }

    sendResponse<INotification>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Notification mark as read successfully!',
      data: result,
    });
  },
);

const deleteNotification = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await NotificationService.deleteNotification(id);
  sendResponse<INotification>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Notification deleted successfully!',
    data: result,
  });
});

export const NotificationController = {
  createNotification,
  getAllNotifications,
  getSingleNotification,
  updateNotification,
  markAsReadNotification,
  deleteNotification,
};
