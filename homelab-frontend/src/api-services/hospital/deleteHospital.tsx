import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteHospital = async (id: string) => {
    const result = await fetchData(`hospitals/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
