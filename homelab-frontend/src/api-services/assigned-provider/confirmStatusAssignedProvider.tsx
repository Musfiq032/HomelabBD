import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const confirmStatusAssignedProvider = async (
  id: string,
) => {
  const result = await fetchData(`assigned-providers/confirm-assigned-provider/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
  });

  return result;
};
