import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const deleteHospitalBill = async (id: string) => {
    const result = await fetchData(`hospital-bills/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": Cookies.get('accessToken')
        },
    });

    return result;
};
