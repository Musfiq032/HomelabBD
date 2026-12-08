
import { getAllServiceDivisions } from '@/api-services/service-division/getAllServiceDivisions'
import ServiceDivisionTable from './serviceDivisionTable'

export default async function ServiceDivision() {
    const { data: serviceDivisions } = await getAllServiceDivisions('sort=-createdAt')
    return (
        <div className='card pb-4'>
            <ServiceDivisionTable serviceDivisions={serviceDivisions} />
        </div>
    )
}
