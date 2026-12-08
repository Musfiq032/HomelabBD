import { fetchData } from "@/lib/fetchData";
import { IService } from "@/types/service";
import Cookies from 'js-cookie'

export const createService = async (payload: Partial<IService>) => {
  const result = await fetchData(`services/create-service`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
