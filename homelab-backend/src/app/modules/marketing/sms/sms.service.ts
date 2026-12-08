import httpStatus from 'http-status';
import { ISMS } from './sms.interface';
import { SMS } from './sms.model';
import { SMSSearchableFields } from './sms.constant';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import ApiError from '../../../../errors/ApiError';
import { calculateSmsInfo } from './sms.helper';
import sendSMS from '../../../../helpers/sendSMS';

const createSMS = async (payload: ISMS): Promise<ISMS> => {
  // // count totalNumbers
  payload.totalNumbers = payload.numbers.split(/[ ,]+/).filter(Boolean).length;
  const smsInfo = calculateSmsInfo(payload.message);
  payload.smsCount = payload.totalNumbers * Number(smsInfo?.smsCount);

  // send SMS
  await sendSMS(payload.numbers, payload.message);

  const result = await SMS.create(payload);
  return result;
};

const getAllSMSes = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<ISMS[]>> => {
  const conditions = searcher(filters, SMSSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = SMS.find(conditions)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    SMS.countDocuments(conditions),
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

const getSingleSMS = async (id: string): Promise<ISMS | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await SMS.findById(id)
    .populate('createdBy')
    .populate('updatedBy');

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'SMS Not found');
  }

  return result;
};

const deleteSMS = async (id: string): Promise<ISMS | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'SMS id is invalid');
  }

  const result = await SMS.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'SMS not found');
  }
  return result;
};

export const SMSService = {
  createSMS,
  getAllSMSes,
  getSingleSMS,
  deleteSMS,
};
