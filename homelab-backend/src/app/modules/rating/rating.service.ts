import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IFilters, IQueries } from '../../../interfaces/queryFilters';
import searcher from '../../../shared/searcher';
import { IRating } from './rating.interface';
import { Rating } from './rating.model';
import { ratingSearchableFields } from './rating.constant';
import { OrderItem } from '../orderItem/orderItem.model';
import { Order } from '../order/order.model';
import { Service } from '../service/service.model';

const createRating = async (payload: IRating): Promise<IRating> => {
  const isValidOrderId = await Order.exists({
    ORDERID: payload.ORDERID,
    createdBy: payload.createdBy,
  }).lean();
  if (!isValidOrderId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid ORDERID');
  }

  // check rated previously for the same ORDERID
  const existingRating = await Rating.findOne({
    ORDERID: payload.ORDERID,
  }).lean();
  if (existingRating) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'You have already rated this order',
    );
  }

  const services = await OrderItem.find({ ORDERID: payload.ORDERID }).select(
    'service',
  );
  const serviceIds = services.map(item => item.service);

  // set the services in the payload as an array of ObjectIds
  payload.service = serviceIds;

  const result = await Rating.create(payload);

  if (!result) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Failed to create rating');
  }

  // Set the rating to orders collection
  await Order.updateOne(
    { ORDERID: payload.ORDERID },
    { rating: payload.rating },
  );

  const serviceIdsAsString = services.map(item => item.service.toString());

  // Step 1: Count how many times each service appears in the order
  const serviceCountMap = new Map<string, number>();
  for (const id of serviceIdsAsString) {
    serviceCountMap.set(id, (serviceCountMap.get(id) || 0) + 1);
  }

  // Step 2: Fetch current ratings and rating counts
  const existingServices = await Service.find({
    _id: { $in: Array.from(serviceCountMap.keys()) },
  }).select('rating ratingCount');

  // Step 3: Prepare bulkWrite operations
  const bulkOps = existingServices.map(service => {
    const idStr = service._id.toString();
    const count = serviceCountMap.get(idStr) || 1;

    const prevRating = service.rating || 0;
    const prevCount = service.ratingCount || 0;

    const newCount = prevCount + count;
    const newAverage =
      (prevRating * prevCount + payload.rating * count) / newCount;

    return {
      updateOne: {
        filter: { _id: service._id },
        update: {
          $set: {
            rating: parseFloat(newAverage.toFixed(1)),
            ratingCount: newCount,
          },
        },
      },
    };
  });

  // Step 4: Execute all updates in a single bulkWrite
  if (bulkOps.length > 0) {
    await Service.bulkWrite(bulkOps);
  }

  return result;
};

const getAllRatings = async (
  filters: IFilters,
  queries: IQueries,
): Promise<IGenericResponse<IRating[]>> => {
  const conditions = searcher(filters, ratingSearchableFields);

  const { limit = 0, skip, fields, sort } = queries;

  const resultQuery = Rating.find(conditions)
    .populate('service', 'name')
    .skip(skip as number)
    .select(fields as string)
    .select('-createdBy -updatedBy -updatedAt')
    .sort(sort)
    .limit(limit as number)
    .lean();

  const [result, total] = await Promise.all([
    resultQuery.exec(),
    Rating.countDocuments(conditions),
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

const getSingleRating = async (id: string): Promise<IRating | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const result = await Rating.findById(id)
    .populate('service', 'name')
    .populate('createdBy', 'name phone')
    .populate('updatedBy', 'name phone')
    .lean();

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Rating Not found');
  }

  return result;
};

const updateRating = async (
  id: string,
  payload: Partial<IRating>,
): Promise<IRating | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Please provide a valid id');
  }

  const targetedData = await Rating.findById(id);

  if (!targetedData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Rating Not found');
  }

  const result = await Rating.findOneAndUpdate({ _id: id }, payload, {
    new: true,
  });

  return result;
};

const deleteRating = async (id: string): Promise<IRating | null> => {
  if (!id) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Rating id is invalid');
  }

  const result = await Rating.findOneAndDelete({ _id: id });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Rating not found');
  }
  return result;
};

export const RatingService = {
  createRating,
  getAllRatings,
  getSingleRating,
  updateRating,
  deleteRating,
};
