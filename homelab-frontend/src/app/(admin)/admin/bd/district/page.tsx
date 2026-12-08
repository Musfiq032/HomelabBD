
import { getAllDistricts } from "@/api-services/bd/distsrict/getAllDistricts"
import DistrictTable from "./districtTable"


export default async function District() {
    const { data: districts } = await getAllDistricts('sort=-createdAt')
    return (
        <div className='card pb-4'>
            <DistrictTable districts={districts} />
        </div>
    )
}
