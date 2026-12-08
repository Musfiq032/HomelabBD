import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { INotification } from './notification.interface';
import { notificationSearchableFields } from './notification.constant';
import { Notification } from './notification.model';

export const createNotification = async (
  payload: INotification,
): Promise<INotification> => {
  const result = await Notification.create(payload);

  return result;
};

const getAllNotifications = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<INotification[]>> => {
  const conditions = searcher(filters, notificationSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Notification.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Notification.countDocuments(conditions),
  ]);

  const page = Math.ceil(total / limit);

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

const getSingleNotification = async (
  id: string,
): Promise<INotification | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Notification.findById(id)
    .populate('createdBy')
    .populate('updatedBy');

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Notification Not found');
  }

  return result;
};

const updateNotification = async (
  id: string,
  payload: Partial<INotification>,
): Promise<INotification | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Notification.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Notification Not found');
  }

  const result = await Notification.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const markAsReadNotification = async (
  id: string,
): Promise<INotification | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Notification.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Notification Not found');
  }

  const result = await Notification.findOneAndUpdate(
    { _id: id },
    { readStatus: 'read' },
    {
      new: true,
    },
  );

  return result;
};

const deleteNotification = async (
  id: string,
): Promise<INotification | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Notification id is invalid');
  }

  const result = await Notification.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Notification not found');
  }
  return result;
};

export const NotificationService = {
  createNotification,
  getAllNotifications,
  getSingleNotification,
  markAsReadNotification,
  updateNotification,
  deleteNotification,
};
