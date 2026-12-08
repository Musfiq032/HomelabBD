import { getAllUsers } from '@/api-services/user/getAllUsers'
import UserTable from './userTable'

export default async function User(props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}
) {
    const searchParams = await props.searchParams;

    const page = searchParams['page'] ?? '1'
    const limit = searchParams['limit'] ?? '100'
    const query = searchParams["query"] ?? "";

    const { data: users, meta } = await getAllUsers(`sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&role=patient&status=active&fields=name email phone status address createdAt`);

    return (
        <div className='card pb-4'>
            <UserTable users={users} totalPages={meta.total ?? 0} limit={Number(limit)} />
        </div>
    )
}
