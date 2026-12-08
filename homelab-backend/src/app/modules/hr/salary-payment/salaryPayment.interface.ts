import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';
import { ISalary } from '../salary/salary.interface';

export type ISalaryPayment = {
  _id: Types.ObjectId;
  salaryId: string | ISalary;
  amount: number;
  paymentMethod:
    | 'cash'
    | 'card'
    | 'bkash'
    | 'rocket'
    | 'mobile-banking'
    | 'bank'
    | 'check';
  paymentType: 'new' | 'due';
  note: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type SalaryPaymentModel = Model<ISalaryPayment, Record<string, unknown>>;
