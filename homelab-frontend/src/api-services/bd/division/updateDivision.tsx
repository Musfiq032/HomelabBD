import { fetchData } from "@/lib/fetchData";
import { IDivision } from "@/types/bd";
import Cookies from 'js-cookie'

export const updateDivision = async (
  id: string,
  payload: Partial<IDivision>
) => {
  const result = await fetchData(`bd/divisions/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
