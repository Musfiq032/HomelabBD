import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';

export type IBanner = {
  _id: Types.ObjectId;
  title: string;
  description: string;
  imgURL: string;
  link: string;
  target: '_blank' | '_self';
  status: 'active' | 'deactive';
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type BannerModel = Model<IBanner, Record<string, unknown>>;
