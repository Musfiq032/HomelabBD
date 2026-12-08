import { fetchData } from "@/lib/fetchData";
import { IServiceType } from "@/types/service-type";
import Cookies from 'js-cookie'

export const createServiceType = async (payload: Partial<IServiceType>) => {
  const result = await fetchData(`service-types/create-service-type`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
