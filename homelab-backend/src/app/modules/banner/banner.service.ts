import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IBanner } from './banner.interface';
import { Banner } from './banner.model';
import { bannerSearchableFields } from './banner.constant';
import { errorlogger } from '../../../shared/logger';
import fs from 'fs';
import path from 'path';

const createBanner = async (payload: IBanner): Promise<IBanner> => {
  const result = await Banner.create(payload);
  return result;
};

const getAllBanners = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IBanner[]>> => {
  const conditions = searcher(filters, bannerSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Banner.find(conditions)
    .populate('createdBy', 'name phone')
    .populate('updatedBy', 'name phone')
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .select('title description imgURL link status')
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Banner.countDocuments(conditions),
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

const getSingleBanner = async (id: string): Promise<IBanner | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Banner.findById(id)
    .populate('createdBy', 'name phone')
    .populate('updatedBy', 'name phone')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Banner Not found');
  }

  return result;
};

const updateBanner = async (
  id: string,
  payload: Partial<IBanner>,
): Promise<IBanner | null> => {
  const result = await Banner.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteBanner = async (id: string): Promise<IBanner | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Banner id is invalid');
  }

  // Delete and retrieve Banner in one step
  const deletedBanner = await Banner.findOneAndDelete({ _id: id });

  if (!deletedBanner) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Banner not found');
  }

  // Check if the deletedBanner has an existing image
  if (deletedBanner.imgURL) {
    const filePath = path.resolve('public', 'uploads', deletedBanner.imgURL);

    // Delete the existing image file
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, err => {
        if (err) errorlogger.error('Error deleting file:', err);
      });
    }
  }

  return deletedBanner;
};

export const BannerService = {
  createBanner,
  getAllBanners,
  getSingleBanner,
  updateBanner,
  deleteBanner,
};
