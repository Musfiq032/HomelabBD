import { Schema, model } from 'mongoose';
import {
  ISalaryIncrement,
  SalaryIncrementModel,
} from './salaryIncrement.interface';

const SalaryIncrementSchema = new Schema<
  ISalaryIncrement,
  SalaryIncrementModel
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

export const SalaryIncrement = model<ISalaryIncrement, SalaryIncrementModel>(
  'SalaryIncrement',
  SalaryIncrementSchema,
);
