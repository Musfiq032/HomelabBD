import { ReactNode } from "react";
import { IServiceDepartment } from "./service-department";
import { IServiceDivision } from "./service-division";
import { IServiceGroup } from "./service-group";
import { IServiceType } from "./service-type";
import { IUser } from "./uesr";

export type IService = {
  serviceName: ReactNode;
  _id?: string;
  description: string;
  code: number;
  name: string;
  status: string;
  sampleType: string;
  price: number;
  priceVariant: any;
  servicePeriod: number;
  serviceDivision: string | IServiceDivision;
  serviceGroup: string | IServiceGroup;
  createdBy: string | IUser;
  updatedBy?: string | IUser | null;
};
