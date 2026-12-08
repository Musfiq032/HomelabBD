import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createAssignedProvider = async (payload: any) => {
  const result = await fetchData(`assigned-providers/create-assigned-provider`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
