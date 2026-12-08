import { fetchData } from "@/lib/fetchData";
import Cookies from "js-cookie";

export const getAvailableAssignedProviderClient = async (
  payload: any = "",
  successNotify: boolean = false,
  errorNotify: boolean = true
) => {
  const result = await fetchData(
    `assigned-providers/available-assigned-provider`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: Cookies.get("accessToken"),
      },
      next: { revalidate: 60, tags: ["assigned-provider"] },
      body: JSON.stringify(payload),
    },
    undefined, // notification false
    successNotify, //success notification false
    errorNotify
  );

  return result;
};
