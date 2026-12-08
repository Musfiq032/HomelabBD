import httpStatus from 'http-status';
import { IFilters, IQueries } from '../../../../interfaces/queryFilters';
import { IGenericResponse } from '../../../../interfaces/common';
import searcher from '../../../../shared/searcher';
import ApiError from '../../../../errors/ApiError';
import { Employee } from '../employee/employee.model';
import { IBonusList } from './bonusList.interface';
import { BonusList } from './bonusList.model';
import { bonusListSearchableFields } from './bonusList.constant';

const createBonusList = async (payload: IBonusList): Promise<IBonusList> => {
  const result = await BonusList.create(payload);
  return result;
};

const getAllBonusLists = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IBonusList[]>> => {
  const conditions = searcher(filters, bonusListSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = BonusList.find(conditions)
    .populate('updatedBy', 'email')
    .skip(skip as number)
    .select(fields as string)
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    BonusList.countDocuments(conditions),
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

const getSingleBonusList = async (id: string): Promise<IBonusList | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await BonusList.findById(id)
    .populate('createdBy', 'email name role')
    .populate('updatedBy', 'email name role');

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Bonus list Not found');
  }

  return result;
};

const updateBonusList = async (
  id: string,
  payload: Partial<IBonusList>,
): Promise<IBonusList | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await BonusList.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Bonus list Not found');
  }

  const result = await BonusList.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  // update department name of all employ under the department
  if (result) {
    await Employee.updateMany(
      { BonusList: targetedData?.name },
      { BonusList: result?.name },
    );
  }

  return result;
};

const deleteBonusList = async (id: string): Promise<IBonusList | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Bonus list id is invalid');
  }

  const result = await BonusList.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Bonus list not found');
  }
  return result;
};

export const BonusListService = {
  createBonusList,
  getAllBonusLists,
  getSingleBonusList,
  updateBonusList,
  deleteBonusList,
};
