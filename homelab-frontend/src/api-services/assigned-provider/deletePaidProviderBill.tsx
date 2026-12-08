import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deletePaidProviderBill = async (
  id: string
) => {
  const result = await fetchData(`assigned-providers/delete-provider-bill/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
  });

  return result;
};
