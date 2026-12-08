import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createReportDispatch = async (payload:any) => {
  const result = await fetchData(`report-dispatches/create-report-dispatch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
