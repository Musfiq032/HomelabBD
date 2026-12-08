import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IHospital } from './hospital.interface';
import { Hospital } from './hospital.model';
import { hospitalSearchableFields } from './hospital.constant';
import { errorlogger } from '../../../shared/logger';
import { generateHospitalID } from '../../../helpers/genereteID';
import fs from 'fs';
import path from 'path';

const createHospital = async (payload: IHospital): Promise<IHospital> => {
  // Hospital code generation logic
  payload.code = (await generateHospitalID()) as string;
  const result = await Hospital.create(payload);
  return result;
};

const getAllHospitals = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IHospital[]>> => {
  const conditions = searcher(filters, hospitalSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Hospital.find(conditions)
    .skip(skip as number)
    .select(fields as string)
    .select('-createdBy -createdAt -updatedBy -updatedAt')
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Hospital.countDocuments(conditions),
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

const getSingleHospital = async (id: string): Promise<IHospital | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Hospital.findById(id)
    .populate('createdBy', 'name phone')
    .populate('updatedBy', 'name phone')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Hospital Not found');
  }

  return result;
};

const updateHospital = async (
  id: string,
  payload: Partial<IHospital>,
): Promise<IHospital | null> => {
  const result = await Hospital.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteHospital = async (id: string): Promise<IHospital | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Hospital id is invalid');
  }

  // Delete and retrieve hospital in one step
  const hospital = await Hospital.findOneAndDelete({ _id: id });

  if (!hospital) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Hospital not found');
  }

  // Check if the hospital has an existing image
  if (hospital.imgURL) {
    const filePath = path.resolve('public', 'uploads', hospital.imgURL);

    // Delete the existing image file
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, err => {
        if (err) errorlogger.error('Error deleting file:', err);
      });
    }
  }

  return hospital;
};

export const HospitalService = {
  createHospital,
  getAllHospitals,
  getSingleHospital,
  updateHospital,
  deleteHospital,
};
