import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteDivision = async (id: string) => {
    const result = await fetchData(`bd/divisions/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
