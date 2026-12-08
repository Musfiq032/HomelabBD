import { Model, Types } from 'mongoose';
import { IServiceDivision } from '../serviceDivision/serviceDivision.interface';
import { IServiceGroup } from '../serviceGroup/serviceGroup.interface';
import { IUser } from '../user/user.interface';

export type IService = {
  _id: Types.ObjectId;
  rating: number;
  ratingCount: number;
  bookCount: number;
  code: number;
  name: string;
  slug: string;
  description: string;
  sampleType: string;
  status: 'active' | 'deactive';
  price: number;
  priceVariant: any;
  servicePeriod: number;
  serviceDivision: Types.ObjectId | IServiceDivision;
  serviceGroup: Types.ObjectId | IServiceGroup;
  createdBy: Types.ObjectId | IUser | null;
  updatedBy: Types.ObjectId | IUser | null;
};

export type ServiceModel = Model<IService, Record<string, unknown>>;
