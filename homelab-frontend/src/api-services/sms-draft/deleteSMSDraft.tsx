import { fetchData } from "@/lib/fetchData";
import Cookies from "js-cookie";

export const deleteSMSDraft = async (id: string) => {
  const result = await fetchData(`sms-drafts/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: Cookies.get("accessToken"),
    },
  });

  return result;
};
