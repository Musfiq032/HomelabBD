import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const duePaymentSalary = async (
  id: string,
  payload: any
) => {
  const result = await fetchData(`salaries/due-payment/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
