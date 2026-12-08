import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const updateServiceDivision = async (
  id: string,
  payload: any
) => {
  const result = await fetchData(`service-divisions/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
