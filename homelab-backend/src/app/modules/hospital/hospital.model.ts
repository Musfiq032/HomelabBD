import { Schema, model } from 'mongoose';
import { IHospital, HospitalModel } from './hospital.interface';
import { status } from './hospital.constant';

const HospitalSchema = new Schema<IHospital, HospitalModel>(
  {
    code: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
    name: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
    imgURL: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      default: 'active',
      enum: {
        values: status,
        message: 'Status can not be `{VALUE}`',
      },
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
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

export const Hospital = model<IHospital, HospitalModel>(
  'Hospital',
  HospitalSchema,
);
