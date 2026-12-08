import { Schema, model } from 'mongoose';
import { ISalaryPayment, SalaryPaymentModel } from './salaryPayment.interface';
import { paymentMethod, paymentType } from './salaryPayment.constant';

const SalaryPaymentSchema = new Schema<ISalaryPayment, SalaryPaymentModel>(
  {
    salaryId: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: {
        values: paymentMethod,
        message: 'Payment method can not be `{VALUE}`',
      },
      required: true,
    },
    paymentType: {
      type: String,
      enum: {
        values: paymentType,
        message: 'Payment type can not be `{VALUE}`',
      },
      required: true,
    },
    note: {
      type: String,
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

export const SalaryPayment = model<ISalaryPayment, SalaryPaymentModel>(
  'SalaryPayment',
  SalaryPaymentSchema,
);
