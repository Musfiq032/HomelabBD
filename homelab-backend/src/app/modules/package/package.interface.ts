import { Model, Types } from 'mongoose';
import { IUser } from '../user/user.interface';
import { IHospital } from '../hospital/hospital.interface';
import { IServiceGroup } from '../serviceGroup/serviceGroup.interface';

export type IPackage = {
  _id: Types.ObjectId;
  bookCount: number;
  serviceGroup: Types.ObjectId | IServiceGroup;
  name: string;
  slug: string;
  imgURL: string;
  services: Types.ObjectId[]; // Referencing Service IDs
  description: string;
  status: 'active' | 'deactive';
  hospital: Types.ObjectId | IHospital;
  discountPercentage: number;
  createdBy: Types.ObjectId | IUser;
  updatedBy: Types.ObjectId | IUser | null;
};

export type PackageModel = Model<IPackage, Record<string, unknown>>;
