import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type IPrescription = {
  _id: Types.ObjectId;
  name: string;
  contactNo: string;
  imgURL: string;
  status: 'pending' | 'resolved';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
  resolvedBy: Types.ObjectId | IUser | null;
  expireAt: Date;
};

export type PrescriptionModel = Model<IPrescription, Record<string, unknown>>;
