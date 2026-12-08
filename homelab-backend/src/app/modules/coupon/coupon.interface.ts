import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type ICoupon = {
  _id: Types.ObjectId;
  code: string;
  description: string;
  type: 'flat' | 'percent';
  value: number;
  maxDiscount: number;
  minOrderAmount: number;
  isActive: boolean;
  validFrom: Date;
  validTo: Date;
  globalLimit: number;
  userLimit: number;
  targetUsers: [Types.ObjectId | IUser];
  usageLogs: [
    {
      user: Types.ObjectId | IUser;
      usedAt: Date;
    },
  ];
  status: 'active' | 'deactive';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type CouponModel = Model<ICoupon, Record<string, unknown>>;
