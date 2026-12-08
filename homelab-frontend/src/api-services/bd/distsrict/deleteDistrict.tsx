import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteDistrict = async (id: string) => {
    const result = await fetchData(`bd/districts/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
