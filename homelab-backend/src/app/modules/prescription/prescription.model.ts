import { Schema, model } from 'mongoose';
import { IPrescription, PrescriptionModel } from './prescription.interface';
import { status } from './prescription.constant';

const PrescriptionSchema = new Schema<IPrescription, PrescriptionModel>(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    contactNo: {
      type: String,
      trim: true,
    },
    imgURL: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      default: 'pending',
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
    resolvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    // Add a createdAt field explicitly for TTL (though timestamps: true already adds it)
    expireAt: {
      type: Date,
      default: () => new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      expires: 0, // triggers exactly on this date
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

export const Prescription = model<IPrescription, PrescriptionModel>(
  'Prescription',
  PrescriptionSchema,
);
