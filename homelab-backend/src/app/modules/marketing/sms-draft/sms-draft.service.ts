import httpStatus from 'http-status';
import { ISMSDraft } from './sms-draft.interface';
import { SMSDraft } from './sms-draft.model';
import { SMSDraftSearchableFields } from './sms-draft.constant';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import ApiError from '../../../../errors/ApiError';

const createSMSDraft = async (payload: ISMSDraft): Promise<ISMSDraft> => {
  const result = await SMSDraft.create(payload);
  return result;
};

const getAllSMSDrafts = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<ISMSDraft[]>> => {
  const conditions = searcher(filters, SMSDraftSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = SMSDraft.find(conditions)
    .populate('createdBy', 'name email')
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    SMSDraft.countDocuments(conditions),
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

const getSingleSMSDraft = async (id: string): Promise<ISMSDraft | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await SMSDraft.findById(id)
    .populate('createdBy')
    .populate('updatedBy');

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'SMS draft Not found');
  }

  return result;
};

const updateSMSDraft = async (
  id: string,
  payload: Partial<ISMSDraft>,
): Promise<ISMSDraft | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await SMSDraft.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'SMS draft Not found');
  }

  const result = await SMSDraft.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteSMSDraft = async (id: string): Promise<ISMSDraft | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'SMS draft id is invalid');
  }

  const result = await SMSDraft.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'SMS draft not found');
  }
  return result;
};

export const SMSDraftService = {
  createSMSDraft,
  getAllSMSDrafts,
  getSingleSMSDraft,
  updateSMSDraft,
  deleteSMSDraft,
};
