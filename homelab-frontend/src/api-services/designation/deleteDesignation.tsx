import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteDesignation = async (id: string) => {
    const result = await fetchData(`designations/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
