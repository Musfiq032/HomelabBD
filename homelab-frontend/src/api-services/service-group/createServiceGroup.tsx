import { fetchData } from "@/lib/fetchData";
import { IServiceGroup } from "@/types/service-group";
import Cookies from 'js-cookie'

export const createServiceGroup = async (payload: Partial<IServiceGroup>) => {
  const result = await fetchData(`service-groups/create-service-group`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
