import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const dueCollection = async (
  id: string,
  payload: any
) => {
  const result = await fetchData(`orders/due-collection/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
