
import { getAllThanas } from "@/api-services/bd/thana/getAllThanas"
import ThanaTable from "./thanaTable"

export default async function Thana() {
    const { data: thanas } = await getAllThanas('sort=-createdAt')
    return (
        <div className='card pb-4'>
            <ThanaTable thanas={thanas} />
        </div>
    )
}
