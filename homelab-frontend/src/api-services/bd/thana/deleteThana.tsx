import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteThana = async (id: string) => {
    const result = await fetchData(`bd/thanas/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
