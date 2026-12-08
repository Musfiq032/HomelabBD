import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { errorlogger } from '../../../shared/logger';
import fs from 'fs';
import path from 'path';
import { IPrescription } from './prescription.interface';
import { Prescription } from './prescription.model';
import { prescriptionSearchableFields } from './prescription.constant';

const createPrescription = async (
  payload: IPrescription,
): Promise<IPrescription> => {
  const result = await Prescription.create(payload);
  return result;
};

const getAllPrescriptions = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IPrescription[]>> => {
  const conditions = searcher(filters, prescriptionSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Prescription.find(conditions)
    .populate('createdBy', 'name phone')
    .populate('resolvedBy', 'name')
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Prescription.countDocuments(conditions),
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

const getSinglePrescription = async (
  id: string,
): Promise<IPrescription | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Prescription.findById(id)
    .populate('createdBy', 'name phone')
    .populate('updatedBy', 'name phone')
    .populate('resolvedBy', 'name phone')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Prescription Not found');
  }

  return result;
};

const updatePrescription = async (
  id: string,
  payload: Partial<IPrescription>,
): Promise<IPrescription | null> => {
  const result = await Prescription.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const resolvedPrescription = async (
  id: string,
  payload: Partial<IPrescription>,
): Promise<IPrescription | null> => {
  const result = await Prescription.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deletePrescription = async (
  id: string,
): Promise<IPrescription | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Prescription id is invalid');
  }

  // Delete and retrieve Prescription in one step
  const deletedPrescription = await Prescription.findOneAndDelete({ _id: id });

  if (!deletedPrescription) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Prescription not found');
  }

  // Check if the deletedPrescription has an existing image
  if (deletedPrescription.imgURL) {
    const filePath = path.resolve(
      'public',
      'uploads',
      deletedPrescription.imgURL,
    );

    // Delete the existing image file
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, err => {
        if (err) errorlogger.error('Error deleting file:', err);
      });
    }
  }

  return deletedPrescription;
};

export const PrescriptionService = {
  createPrescription,
  getAllPrescriptions,
  getSinglePrescription,
  updatePrescription,
  resolvedPrescription,
  deletePrescription,
};
