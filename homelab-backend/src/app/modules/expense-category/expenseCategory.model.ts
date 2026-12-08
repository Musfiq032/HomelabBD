import { Schema, model } from 'mongoose';
import {
  ExpenseCategoryModel,
  IExpenseCategory,
} from './expenseCategory.interface';
import { status } from './expenseCategory.constant';

const ExpenseCategorySchema = new Schema<
  IExpenseCategory,
  ExpenseCategoryModel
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
        message: 'Status can not be `{VALUE}`',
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

export const ExpenseCategory = model<IExpenseCategory, ExpenseCategoryModel>(
  'ExpenseCategory',
  ExpenseCategorySchema,
);
