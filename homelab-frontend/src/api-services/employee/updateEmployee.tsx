import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const updateEmployee = async (
  id: string,
  payload: Partial<any>
) => {
  const result = await fetchData(`employees/${id}`, {
    method: "PATCH",
    headers: {
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
