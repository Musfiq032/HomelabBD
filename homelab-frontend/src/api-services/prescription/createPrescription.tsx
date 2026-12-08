import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createPrescription = async (payload: any) => {
  const result = await fetchData(`prescriptions/create-prescription`, {
    method: "POST",
      headers: {
      // "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
