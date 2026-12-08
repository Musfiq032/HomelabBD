import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';

export type IBonus = {
  _id: Types.ObjectId;
  bonusId: string;
  employeeId: string;
  bonus: string;
  amount: number;
  paymentMethod:
    | 'cash'
    | 'card'
    | 'bkash'
    | 'rocket'
    | 'mobile-banking'
    | 'bank'
    | 'check';
  note: string;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type BonusModel = Model<IBonus, Record<string, unknown>>;
