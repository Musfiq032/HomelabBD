import { IUser } from "./uesr";

export type IHospital = {
  length: number;
  _id?: string;
  code?: number;
  name: string;
  type: string;
  age?: string;
  gender?: string;
  phoneNumber: string;
  email?: string;
  address?: string;
  NID?: string;
  thana?: string;
  district?: string;
  division?: string;
  imgPath?: string;
  user?: string;
  status?: string;
  createdBy: string | IUser;
  updatedBy?: string | IUser | null;
};
