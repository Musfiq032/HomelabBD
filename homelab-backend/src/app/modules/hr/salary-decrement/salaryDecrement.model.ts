import { Schema, model } from 'mongoose';
import {
  ISalaryDecrement,
  SalaryDecrementModel,
} from './salaryDecrement.interface';

const SalaryDecrementSchema = new Schema<
  ISalaryDecrement,
  SalaryDecrementModel
>(
  {
    employeeId: {
      type: String,
      required: true,
    },
    baseSalary: {
      type: Number,
      required: true,
    },
    salary: {
      type: Number,
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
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

export const SalaryDecrement = model<ISalaryDecrement, SalaryDecrementModel>(
  'SalaryDecrement',
  SalaryDecrementSchema,
);
