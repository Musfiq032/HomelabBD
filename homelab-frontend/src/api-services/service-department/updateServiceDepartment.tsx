import { fetchData } from "@/lib/fetchData";
import { IServiceType } from "@/types/service-type";
import Cookies from 'js-cookie'

export const updateServiceDepartment = async (
  id: string,
  payload: Partial<IServiceType>
) => {
  const result = await fetchData(`service-departments/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
