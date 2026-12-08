import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const resolvedPrescription = async (id: string) => {
  const result = await fetchData(
    `prescriptions/resolved-prescription/${id}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": Cookies.get('accessToken')
      },
    },
    false
  );

  return result;
};
