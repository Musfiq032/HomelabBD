import React from 'react'
import ExpenseTable from './expenseTable';
import { getAllExpenses } from '@/api-services/expense/getAllExpenses';
import { getUserServer } from '@/lib/user';
import { redirect } from 'next/navigation';

export default async function Expense(
    props: {
        searchParams: Promise<{ [key: string]: string | string[] | undefined }>
    }
) {
    const searchParams = await props.searchParams;
    const startDate = searchParams['startDate'] ?? ''
    const endDate = searchParams['endDate'] ?? ''
    const page = searchParams["page"] ?? "1";
    const limit = searchParams["limit"] ?? "1000";
    const user = await getUserServer();
    
    if (!([
        "admin",
        "super_admin",
        "account_admin",
    ].includes(user!?.role))) {
        redirect("/");
    }

    const { data, meta } = await getAllExpenses(`createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&page=${page}&limit=${limit}&fields=expenseDate purpose description createdAt createdBy updatedAt updatedBy amount`);

    return (
        <ExpenseTable expenses={data} startDate={startDate} endDate={endDate} totalPages={meta.total ?? 0} limit={Number(limit)} />
    )
}
