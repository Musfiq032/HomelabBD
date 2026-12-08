import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const getSingleOrderClient = async (id: string) => {
  const result = await fetchData(
    `orders/${id}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": Cookies.get('accessToken')
      },
    },
    true,//result notification show by toast 
    false // success motification notification false, only error notification show
  );

  return result;
};
