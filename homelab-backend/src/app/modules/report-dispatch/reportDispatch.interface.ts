import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type IReportDispatch = {
  _id: Types.ObjectId;
  ORDERID: string;
  deliveryMethod: string; // courier service, in-house delivery, etc.
  note: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type ReportDispatchModel = Model<
  IReportDispatch,
  Record<string, unknown>
>;
