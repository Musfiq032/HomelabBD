import { fetchData } from "@/lib/fetchData";
import { IServiceDepartment } from "@/types/service-department";
import Cookies from 'js-cookie'

export const createServiceDepartment = async (payload: Partial<IServiceDepartment>) => {
  const result = await fetchData(`service-departments/create-service-department`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
