import { Model, Types } from 'mongoose';
import { IHospital } from '../hospital/hospital.interface';
import { IUser } from '../user/user.interface';

export type ICommissionReceived = {
  _id: Types.ObjectId;
  ORDERID: string;
  hospital: Types.ObjectId | IHospital;
  amount: number;
  note: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type CommissionReceivedModel = Model<
  ICommissionReceived,
  Record<string, unknown>
>;
