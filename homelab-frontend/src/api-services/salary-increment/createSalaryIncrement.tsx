import { fetchData } from "@/lib/fetchData";
import Cookies from "js-cookie";

export const createSalaryIncrement = async (payload: Partial<any>) => {
  const result = await fetchData(`salary-increments/create-increment`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: Cookies.get("accessToken"),
    },
    body: JSON.stringify(payload),
  });

  return result;
};
