import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const getSingleThanaByName = async (name: string) => {
  const result = await fetchData(
    `bd/thanas/name/${name}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": Cookies.get('accessToken')
      },
    },
    false
  );

  return result;
};
