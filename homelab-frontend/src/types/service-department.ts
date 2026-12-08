import { IServiceDivision } from "./service-division";
import { IUser } from "./uesr";

export type IServiceDepartment = {
  _id?: string;
  name: string;
  roomNo: string;
  serviceDivision: string | IServiceDivision;
  status: string;
  createdBy: string | IUser;
  updatedBy?: string | IUser | null;
};
