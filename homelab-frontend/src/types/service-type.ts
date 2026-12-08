import { IUser } from "./uesr";

export type IServiceType = {
  _id?: string;
  name: string;
  status: string;
  createdBy: string | IUser;
  updatedBy?: string | IUser | null;
};
