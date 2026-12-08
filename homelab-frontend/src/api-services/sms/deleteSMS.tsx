import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteSMS = async (id: string) => {
    const result = await fetchData(`smses/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
