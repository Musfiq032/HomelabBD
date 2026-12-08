import { fetchData } from "@/lib/fetchData";
import { IThana } from "@/types/bd";
import Cookies from 'js-cookie'

export const createThana = async (payload: Partial<IThana>) => {
  const result = await fetchData(`bd/thanas/create-thana`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
