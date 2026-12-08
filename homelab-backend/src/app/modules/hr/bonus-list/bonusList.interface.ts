import { Model, Types } from 'mongoose';
import { IUser } from '../../user/user.interface';

export type IBonusList = {
  _id: Types.ObjectId;
  name: string;
  amount: number;
  type: 'percentage' | 'fixed' | 'custom';
  description: string;
  status: 'active' | 'deactive';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type BonusListModel = Model<IBonusList, Record<string, unknown>>;
