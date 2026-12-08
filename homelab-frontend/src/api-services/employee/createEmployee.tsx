import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createEmployee = async (payload: any) => {
  const result = await fetchData(`employees/create-employee`, {
    method: "POST",
    headers: {
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
