import { fetchData } from "@/lib/fetchData";
import Cookies from "js-cookie";

export const getSingleDesignationClient = async (
  id: string,
  successNotify: boolean = false
) => {
  const result = await fetchData(
    `designations/${id}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: Cookies.get("accessToken"),
      },
    },
    undefined, // notification false
    successNotify //success notification false
  );

  return result;
};
