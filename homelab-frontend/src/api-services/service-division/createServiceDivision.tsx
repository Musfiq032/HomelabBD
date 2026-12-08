import { fetchData } from "@/lib/fetchData";
import { IServiceDivision } from "@/types/service-division";
import Cookies from 'js-cookie'

export const createServiceDivision = async (payload: Partial<IServiceDivision>) => {
  const result = await fetchData(`service-divisions/create-service-division`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
