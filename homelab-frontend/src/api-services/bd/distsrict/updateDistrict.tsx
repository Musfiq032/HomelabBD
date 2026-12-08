import { fetchData } from "@/lib/fetchData";
import { IDistrict } from "@/types/bd";
import Cookies from 'js-cookie'

export const updateDistrict = async (
  id: string,
  payload: Partial<IDistrict>
) => {
  const result = await fetchData(`bd/districts/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
