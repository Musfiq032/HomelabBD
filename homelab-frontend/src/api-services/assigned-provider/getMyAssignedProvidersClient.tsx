import { fetchData } from "@/lib/fetchData";
import Cookies from "js-cookie";

export const getMyAssignedProvidersClient = async (query: string = "") => {
  const result = await fetchData(
    `assigned-providers/get-my-assigned-providers?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: Cookies.get("accessToken"),
      },
      next: { cache: 'no-store', tags: ["assigned-provider"] },
    },
    false
  );

  return result;
};
