import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteBonusList = async (id: string) => {
    const result = await fetchData(`bonus-lists/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
