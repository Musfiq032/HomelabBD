import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type IReport = {
  _id: Types.ObjectId;
  ORDERID: string;
  services: Types.ObjectId[];
  reportURL: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type ReportModel = Model<IReport, Record<string, unknown>>;
