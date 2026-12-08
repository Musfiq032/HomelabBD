import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createPackage = async (payload: any) => {
  const result = await fetchData(`packages/create-package`, {
    method: "POST",
    headers: {
      // "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
