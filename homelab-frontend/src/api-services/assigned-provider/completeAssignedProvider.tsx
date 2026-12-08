import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const completeAssignedProvider = async (
  id: string,
) => {
  const result = await fetchData(`assigned-providers/complete-assigned-provider/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
  });

  return result;
};
