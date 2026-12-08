import { fetchData } from "@/lib/fetchData";
import { IServiceGroup } from "@/types/service-group";
import Cookies from 'js-cookie'

export const updateServiceGroup = async (
  id: string,
  payload: Partial<IServiceGroup>
) => {
  const result = await fetchData(`service-groups/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
