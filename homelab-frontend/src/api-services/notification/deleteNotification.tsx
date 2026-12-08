import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteNotification = async (id: string) => {
    const result = await fetchData(`notifications/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
