import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type IRefund = {
  _id: Types.ObjectId;
  ORDERID: string;
  amount: number;
  refundMethod: 'cash' | 'card' | 'bkash' | 'rocket' | 'mobile-banking';
  note: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type RefundModel = Model<IRefund, Record<string, unknown>>;
