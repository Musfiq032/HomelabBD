import { fetchData } from "@/lib/fetchData";
import Cookies from "js-cookie";

export const getAllBonusListsClient = async (
  query: string = "",
  successNotify: boolean = false,
  errorNotify: boolean = true
) => {
  const result = await fetchData(
    `bonus-lists?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: Cookies.get("accessToken"),
      },
      next: { revalidate: 60, tags: ["bonus-list"] },
    },
    undefined, // notification false
    successNotify, //success notification false
    errorNotify
  );

  return result;
};
