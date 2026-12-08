import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';

export type ISMS = {
  _id: Types.ObjectId;
  numbers: string;
  message: string;
  totalNumbers: number;
  smsCount: number;
  note: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type SMSModel = Model<ISMS, Record<string, unknown>>;
