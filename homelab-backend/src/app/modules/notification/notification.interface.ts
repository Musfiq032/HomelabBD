import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type INotification = {
  _id: Types.ObjectId;
  message: string;
  link: string;
  readStatus: 'read' | 'unread';
  accessType: 'all' | 'admin' | 'user';
  user: Types.ObjectId | IUser | null;
  createdBy: Types.ObjectId | IUser | null;
  updatedBy: Types.ObjectId | IUser | null;
  createdAt: Date;
};

export type NotificationModel = Model<INotification, Record<string, unknown>>;
