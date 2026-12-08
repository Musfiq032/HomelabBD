import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const updateHospital = async (
  id: string,
  payload: any
) => {
  const result = await fetchData(`hospitals/${id}`, {
    method: "PATCH",
    headers: {
      // "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
