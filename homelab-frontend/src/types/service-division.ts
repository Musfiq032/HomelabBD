import { IUser } from "./uesr";

export type IServiceDivision = {
  _id?: string;
  name: string;
  status: string;
  createdBy: string | IUser;
  updatedBy?: string | IUser | null;
};
