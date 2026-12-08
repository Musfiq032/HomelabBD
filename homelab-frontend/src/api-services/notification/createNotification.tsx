import { fetchData } from "@/lib/fetchData";
import { IService } from "@/types/service";
import Cookies from 'js-cookie'

export const createNotification = async (payload: any) => {
  const result = await fetchData(`notifications/create-notification`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
