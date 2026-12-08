import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type IAssignedProvider = {
  _id: Types.ObjectId;
  provider: Types.ObjectId | IUser;
  ORDERID: string;
  scheduledDate: Date;
  timeSlot:
    | '8am-10am'
    | '10am-12pm'
    | '12pm-2pm'
    | '2pm-4pm'
    | '4pm-6pm'
    | '6pm-8pm';
  status: 'pending' | 'confirmed' | 'completed' | 'canceled';
  completedAt?: Date;
  cancellationReason?: string;
  canceledBy: Types.ObjectId | IUser | null;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;

  // payment related data
  paymentStatus: 'paid' | 'unpaid';
  amount: number;
  paidAt: Date;
  paidBy: Types.ObjectId | IUser | null;
};

export type AssignedProviderModel = Model<
  IAssignedProvider,
  Record<string, unknown>
>;
