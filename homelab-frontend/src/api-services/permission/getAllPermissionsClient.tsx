import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const getAllPermissionsClient = async (query: string = "") => {
  const result = await fetchData(
    `permissions?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": Cookies.get('accessToken')
      },
      next: { revalidate: 60, tags: ["permission"] },
    },
    false
  );

  return result;
};
