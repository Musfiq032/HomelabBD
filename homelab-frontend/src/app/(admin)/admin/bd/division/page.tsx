import { getAllDivisions } from "@/api-services/bd/division/getAllDivisions"
import DivisionTable from "./divisionTable"


export default async function Division() {
    const { data: divisions } = await getAllDivisions()
    return (
        <div className='card pb-4'>
            <DivisionTable divisions={divisions} />
        </div>
    )
}
