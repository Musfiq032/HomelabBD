import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const updatePrescription = async (
  id: string,
  payload: any
) => {
  const result = await fetchData(`prescriptions/${id}`, {
    method: "PATCH",
    headers: {
      // "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
