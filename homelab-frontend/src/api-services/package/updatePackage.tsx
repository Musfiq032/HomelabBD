import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const updatePackage = async (
  id: string,
  payload: any
) => {
  const result = await fetchData(`packages/${id}`, {
    method: "PATCH",
    headers: {
      // "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
