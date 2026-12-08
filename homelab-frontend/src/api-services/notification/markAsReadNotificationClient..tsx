import { fetchData } from "@/lib/fetchData";
import Cookies from "js-cookie";

export const markAsReadNotification = async (
  id: string = "",
  successNotify: boolean = false,
  errorNotify: boolean = false
) => {
  const result = await fetchData(
    `notifications/mark-as-read/${id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: Cookies.get("accessToken"),
      },
      next: { tag: ['notification'] }
    },
    undefined, // notification false
    successNotify, //success notification false
    errorNotify
  );

  return result;
};
