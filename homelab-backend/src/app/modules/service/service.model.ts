import { Schema, model } from 'mongoose';
import { IService, ServiceModel } from './service.interface';
import { status } from './service.constant';

// Define the schema for the objects inside the priceVariant array
const PriceVariantSchema = new Schema(
  {
    hospital: { type: String, required: true },
    code: { type: String, required: true },
    price: { type: Number, required: true },
    B2B: { type: Number, default: 0 },
    agent: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
  },
  { _id: false }, // Prevents Mongoose from creating a unique _id field for each object
);

const ServiceSchema = new Schema<IService, ServiceModel>(
  {
    code: {
      type: Number,
      unique: true,
      required: true,
    },
    rating: {
      type: Number,
      default: 0,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
    bookCount: {
      type: Number,
      default: 0,
    },
    name: {
      type: String,
      unique: true,
      required: true,
    },
    slug: {
      type: String,
      required: true,
    },
    description: {
      trim: true,
      type: String,
    },
    sampleType: {
      trim: true,
      type: String,
    },
    status: {
      type: String,
      default: 'active',
      enum: {
        values: status,
        message: 'Service status can not be `{VALUE}`',
      },
    },
    price: {
      type: Number,
      required: true,
    },
    priceVariant: {
      type: [PriceVariantSchema], // Array of objects with the defined structure
      default: [], // Default value as an empty array
    },
    servicePeriod: {
      type: Number,
      default: 0,
    },
    serviceDivision: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceDivision',
      required: true,
    },
    serviceGroup: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceGroup',
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

export const Service = model<IService, ServiceModel>('Service', ServiceSchema);
