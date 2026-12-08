import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteBonus = async (id: string) => {
    const result = await fetchData(`bonuses/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
