import PermissionTable from './permissionTable'
import { getAllPermissions } from '@/api-services/permission/getAllPermissions'

export default async function Permission() {
    const { data: permissions } = await getAllPermissions('sort=-createdAt')
    return (
        <div className='card max-w-2xl mx-auto pb-4 px-3'>
            <PermissionTable permissions={permissions} />
        </div>
    )
}
