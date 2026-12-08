import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createSalary = async (payload: any) => {
  const result = await fetchData(`salaries/create-salary`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
