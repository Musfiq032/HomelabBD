import { fetchData } from "@/lib/fetchData";
import { IDistrict } from "@/types/bd";
import Cookies from 'js-cookie'

export const updateThana = async (
  id: string,
  payload: Partial<IDistrict>
) => {
  const result = await fetchData(`bd/thanas/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
