import { fetchData } from "@/lib/fetchData";
import Cookies from "js-cookie";

export const createSalaryDecrement = async (payload: Partial<any>) => {
  const result = await fetchData(`salary-decrements/create-decrement`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: Cookies.get("accessToken"),
    },
    body: JSON.stringify(payload),
  });

  return result;
};
