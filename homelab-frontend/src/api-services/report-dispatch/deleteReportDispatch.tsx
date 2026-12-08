import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteReportDispatch = async (id: string) => {
    const result = await fetchData(`report-dispatches/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
