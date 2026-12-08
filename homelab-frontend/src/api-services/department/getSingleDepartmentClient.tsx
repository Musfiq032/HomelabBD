import { fetchData } from "@/lib/fetchData";
import Cookies from "js-cookie";

export const getSingleDepartmentClient = async (
  id: string,
  successNotify: boolean = false
) => {
  const result = await fetchData(
    `departments/${id}`,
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
