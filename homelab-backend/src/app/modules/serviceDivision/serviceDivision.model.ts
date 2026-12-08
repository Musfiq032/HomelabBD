import { Schema, model } from 'mongoose';
import {
  IServiceDivision,
  ServiceDivisionModel,
} from './serviceDivision.interface';
import { status } from './serviceDivision.constant';

const ServiceDivisionSchema = new Schema<
  IServiceDivision,
  ServiceDivisionModel
>(
  {
    name: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
    status: {
      type: String,
      default: 'active',
      enum: {
        values: status,
        message: 'Service division status can not be `{VALUE}`',
      },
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

export const ServiceDivision = model<IServiceDivision, ServiceDivisionModel>(
  'ServiceDivision',
  ServiceDivisionSchema,
);
