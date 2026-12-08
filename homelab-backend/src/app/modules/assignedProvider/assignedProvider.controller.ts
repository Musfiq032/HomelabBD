import { calculateSmsInfo } from './../marketing/sms/sms.helper';
import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import queryFilters from '../../../shared/queryFilters';
import sendResponse from '../../../shared/sendResponse';
import { AssignedProviderService } from './assignedProvider.service';
import { IAssignedProvider } from './assignedProvider.interface';
import { AssignedProvider } from './assignedProvider.model';
import { io } from '../../../server';
import { Notification } from '../notification/notification.model';
import { Order } from '../order/order.model';

const getTotalProviderBills = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await AssignedProviderService.getTotalProviderBills(
      filters.filters,
      filters.queries,
    );
    sendResponse<IAssignedProvider[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Total provider paid bill retrieved successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const createAssignedProvider = catchAsync(
  async (req: Request, res: Response) => {
    const { status, ...payload } = req.body;

    payload.createdBy = req.user?._id;

    const result =
      await AssignedProviderService.createAssignedProvider(payload);

    if (result) {
      if (io) {
        io.emit('assignedProvider', result);
      }
    }

    sendResponse<IAssignedProvider>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Provider assigned successfully!',
      data: result,
    });
  },
);

const getAllAssignedProviders = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await AssignedProviderService.getAllAssignedProviders(
      filters.filters,
      filters.queries,
    );
    sendResponse<IAssignedProvider[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Assigned provider retrieved successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getMyAssignedProviders = catchAsync(
  async (req: Request, res: Response) => {
    const filters = queryFilters(
      req.query as Record<string, string | undefined>,
      req,
    );
    const result = await AssignedProviderService.getMyAssignedProviders(
      req.user!._id,
      filters.filters,
      filters.queries,
    );
    sendResponse<IAssignedProvider[]>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Assigned provider retrieved successfully!',
      meta: result.meta,
      data: result.data,
    });
  },
);

const getSingleAssignedProvider = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await AssignedProviderService.getSingleAssignedProvider(id);

    sendResponse<IAssignedProvider>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Assigned provider retrieved successfully!',
      data: result,
    });
  },
);

const updateAssignedProvider = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
    const { createdBy, ...updatedData } = req.body;
    updatedData.updatedBy = req.user?._id;
    const result = await AssignedProviderService.updateAssignedProvider(
      id,
      updatedData,
    );

    sendResponse<IAssignedProvider>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Assigned provider updated successfully!',
      data: result,
    });
  },
);

const confirmStatusAssignedProvider = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await AssignedProviderService.confirmStatusAssignedProvider(
      id,
      req.user?._id,
    );

    sendResponse<IAssignedProvider>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Assigned provider confirmed successfully!',
      data: result,
    });
  },
);

const cancelAssignedProvider = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
    const { cancellationReason, ...others } = req.body;

    const targetedData = await AssignedProvider.findById(id);

    if (!targetedData) {
      throw new Error('Assigned provider Not found');
    }

    if (targetedData.status === 'canceled') {
      throw new Error('Assigned provider already canceled');
    }

    if (req.user?.role === 'provider') {
      const userId = req.user._id.toString();
      if (targetedData.provider.toString() !== userId) {
        throw new Error(
          'You are not authorized to cancel this assigned provider',
        );
      }

      if (targetedData.status !== 'pending') {
        throw new Error('You can only cancel a pending assigned provider');
      }
    }

    const result = await AssignedProviderService.cancelAssignedProvider(id, {
      status: 'canceled',
      cancellationReason: cancellationReason,
      canceledBy: req.user?._id,
    });

    if (result) {
      try {
        // back the order status to confirmed form assigned-provider
        const orderResult = await Order.findOneAndUpdate(
          { ORDERID: targetedData.ORDERID },
          { status: 'confirmed', new: true },
        );

        if (req.user?.role === 'provider') {
          const notification = await Notification.create({
            createdBy: req.user?._id,
            accessType: 'admin',
            message: `Assigned canceled by ${req?.user?.name}! ${cancellationReason}`,
            link: `/user/assigned-provider?query=${result?.ORDERID}&page=1`,
          });

          if (notification) {
            if (io) {
              io.emit('notificationCreated', notification);
              io.emit('orderCreated', orderResult);
            }
          }
        }
      } finally {
        if (io) {
          io.emit('assignedProvider', result);
        }
      }
    }

    sendResponse<IAssignedProvider>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Assigned provider canceled successfully!',
      data: result,
    });
  },
);

const completeAssignedProvider = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const targetedData = await AssignedProvider.findById(id);

    if (!targetedData) {
      throw new Error('Assigned provider Not found');
    }

    if (targetedData.status === 'completed') {
      throw new Error('Assigned provider already completed');
    }

    if (req.user?.role === 'provider') {
      const userId = req.user._id.toString();
      if (targetedData.provider.toString() !== userId) {
        throw new Error(
          'You are not authorized to completed this assigned provider',
        );
      }

      if (targetedData.status !== 'confirmed') {
        throw new Error('Confirm before complete the order');
      }
    }

    const result = await AssignedProviderService.completeAssignedProvider(id, {
      status: 'completed',
      completedAt: new Date(),
      updatedBy: req.user?._id,
    });

    if (result) {
      if (io) {
        io.emit('assignedProvider', result);
        io.emit('orderCreated', result);
      }
    }

    sendResponse<IAssignedProvider>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Assigned task completed successfully!',
      data: result,
    });
  },
);

const deleteAssignedProvider = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await AssignedProviderService.deleteAssignedProvider(id);
    sendResponse<IAssignedProvider>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Assigned provider deleted successfully!',
      data: result,
    });
  },
);

const payProviderBill = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { amount } = req.body;

  const targetedData = await AssignedProvider.findById(id);

  if (!targetedData) {
    throw new Error('Assigned provider Not found');
  }

  if (targetedData.paymentStatus === 'paid') {
    throw new Error('Payment already paid');
  }

  if (targetedData.status === 'canceled') {
    throw new Error('Assignment canceled!');
  }

  if (targetedData.status !== 'completed') {
    throw new Error('Assignment is not completed yet!');
  }

  const result = await AssignedProviderService.payProviderBill(id, {
    paymentStatus: 'paid',
    paidAt: new Date(),
    paidBy: req.user?._id,
    amount: amount,
  });

  sendResponse<IAssignedProvider>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Assigned provider bill paid successfully!',
    data: result,
  });
});

const deletePaidProviderBill = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const targetedData = await AssignedProvider.findById(id);

    if (!targetedData) {
      throw new Error('Assigned provider Not found');
    }

    if (targetedData.paymentStatus !== 'paid') {
      throw new Error('Bill not paid yet!');
    }

    const result = await AssignedProviderService.deletePaidProviderBill(id, {
      $unset: {
        paidAt: '',
        paidBy: '',
      },
      $set: {
        paymentStatus: 'unpaid',
        amount: 0,
      },
    });

    sendResponse<IAssignedProvider>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Assigned provider bill delete successfully!',
      data: result,
    });
  },
);

const getAvailableAssignedProvider = catchAsync(
  async (req: Request, res: Response) => {
    const { scheduledDate, ...others } = req.body;
    const result =
      await AssignedProviderService.getAvailableAssignedProvider(scheduledDate);
    sendResponse<any>(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Get available assigned provider successfully!',
      data: result,
    });
  },
);

export const AssignedProviderController = {
  getTotalProviderBills,
  createAssignedProvider,
  getAllAssignedProviders,
  getMyAssignedProviders,
  getSingleAssignedProvider,
  updateAssignedProvider,
  confirmStatusAssignedProvider,
  completeAssignedProvider,
  cancelAssignedProvider,
  deleteAssignedProvider,
  payProviderBill,
  deletePaidProviderBill,
  getAvailableAssignedProvider,
};
