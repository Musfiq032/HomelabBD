import { Schema, model } from 'mongoose';
import {
  IHospitalBill,
  HospitalBillModel,
} from './hospitalBill.interface';

const HospitalBillSchema = new Schema<
  IHospitalBill,
  HospitalBillModel
>(
  {
    hospital: {
      type: Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true,
    },
    ORDERID: { type: String, required: true },
    amount: { type: Number, required: true },
    note: { type: String },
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

export const HospitalBill = model<IHospitalBill, HospitalBillModel>(
  'HospitalBill',
  HospitalBillSchema,
);
