import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type IPayment = {
  _id: Types.ObjectId;
  ORDERID: string;
  amount: number;
  discountAmount: number;
  discountPercent: number;
  paymentMethod: 'cash' | 'card' | 'bkash' | 'rocket' | 'mobile-banking';
  paymentType: 'new' | 'due';
  note: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type PaymentModel = Model<IPayment, Record<string, unknown>>;
