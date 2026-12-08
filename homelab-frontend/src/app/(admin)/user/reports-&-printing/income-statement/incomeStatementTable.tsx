'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { printComponent } from '@/helpers/printUtility';
import { FaAngleDown, FaAngleUp } from 'react-icons/fa6';

interface ExpenseDetail {
    name: string;
    amount: number;
}


const pageStyle = `
@page{
    size: portrait;
    margin: 0;  
}
`;

export default function IncomeStatementTable({
    payments,
    refunds,
    expenses,
    hospitalBill,
    providerBills,
    commissions,
    startDate,
    endDate,
    user,
}: {
    payments: any[];
    refunds: any[];
    expenses: any[];
    providerBills: any[];
    hospitalBill: any[];
    commissions: any[];
    startDate: any;
    endDate: any;
    user: any;
}) {
    const componentRef = useRef(null);
    const [showOtherExpenses, setShowOtherExpenses] = useState(false);
    const router = useRouter();

    const handlePrint = async (
        printRef: React.RefObject<any>,
        pageStyle?: string
    ) => {
        if (printRef.current) {
            // Ensure the DOM is updated and printRef is populated
            await new Promise((resolve) => setTimeout(resolve, 0));
            // Call the printComponent function
            await printComponent(printRef.current, pageStyle);
        }
    };

    const formatedStartDate = format(new Date(startDate), "dd-MMM-yyyy p");
    const formatedEndDate = format(new Date(endDate), "dd-MMM-yyyy p");



    const company = {
        name: 'Homelab BD',
        logoSrc: '/logo.png',
        address: 'Sher-e-Bangla Nagar, Dhaka, Bangladesh',
        contact: '01337-460997',
        period: 'June 1 – June 15, 2025',
    };

    const report = {
        hospitalBill: hospitalBill.length ? hospitalBill[0]?.totalAmount : 0,
        subtotal: payments.length ? payments[0]?.subtotal : 0,
        discountAmount: payments.length ? payments[0]?.discountAmount : 0,
        receivedAmount: payments.length ? payments[0]?.totalAmount : 0,
        refundAmount: refunds.length ? refunds[0]?.totalAmount : 0,
        due: payments.length ? payments[0]?.due : 0,
        commissionReceived: commissions.length ? commissions[0]?.totalAmount : 0,
        providerBill: providerBills.length ? providerBills[0]?.totalAmount : 0,
        otherExpensesBreakdown: expenses.map((expense: any) => ({
            name: `${expense.purpose}`,
            amount: expense.totalExpenseAmount,
        })) as ExpenseDetail[],
    };

    const serviceCost = report?.hospitalBill;
    const totalOtherExpenses = report?.otherExpensesBreakdown.reduce(
        (sum, exp) => sum + exp.amount,
        0
    );
    const totalRevenueReceived = report?.receivedAmount + report?.commissionReceived;
    const totalReceivable = report?.receivedAmount + report?.due;
    const totalExpensesExclOther = report?.refundAmount + serviceCost + report?.providerBill;
    const totalExpenses = totalExpensesExclOther + totalOtherExpenses;
    const netProfitBeforeOther = totalRevenueReceived - totalExpensesExclOther;
    const netProfit = totalRevenueReceived - totalExpenses;



    const handleBack = () => {
        router.back();
    };

    return (
        <div className="bg-white p-4 sm:p-6 md:p-8  mx-auto font-sans text-gray-800 print:p-4 print:bg-white print:max-w-full print:w-full print:mx-0">
            <div className="container">
                {/* Back Button */}
                <button
                    onClick={handleBack}
                    className="flex items-center gap-1 mb-2 text-blue-600 hover:text-blue-800 print:hidden cursor-pointer"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                    >
                        <path
                            fillRule="evenodd"
                            d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                            clipRule="evenodd"
                        />
                    </svg>
                    Back
                </button>


                <div ref={componentRef} className="print:p-14">
                    {/* Header */}
                    <header className="flex print:flex-row flex-col md:flex-row items-center print:items-start md:items-start print:justify-between md:justify-between gap-4 border-b border-gray-200 pb-4 mb-6 print:border-none">
                        <div className="flex items-center gap-4">
                            {company.logoSrc && (
                                <div className="w-16 h-16 relative">
                                    <Image
                                        src={company.logoSrc}
                                        alt="Company Logo"
                                        fill
                                        style={{ objectFit: 'contain' }}
                                        className="print:invert-0"
                                    />
                                </div>
                            )}
                            <div>
                                <h1 className="text-xl sm:text-2xl font-bold text-blue-800 leading-tight">
                                    {company.name}
                                </h1>
                                <p className="text-xs text-gray-600">{company.address}</p>
                                <p className="text-xs text-gray-600">Phone: {company.contact}</p>
                            </div>
                        </div>

                        <div className="text-center print:text-right md:text-right">
                            <h2 className="text-lg sm:text-xl font-semibold text-blue-700">
                                INCOME STATEMENT
                            </h2>
                            <p className="text-sm text-gray-600 font-medium">{formatedStartDate} To {formatedEndDate}</p>
                            <button
                                onClick={async () => await handlePrint(componentRef, pageStyle)}
                                className="mt-2 px-3 py-1 text-sm bg-blue-600 text-white rounded shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 print:hidden cursor-pointer"
                            >
                                Print Report
                            </button>
                        </div>
                    </header>
                    {/* Desktop Table Layout */}
                    <div className="hidden md:block rounded-lg mb-6 print:block">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-blue-100 text-left">
                                    <th className="p-2 border border-gray-300">Category</th>
                                    <th className="p-2 border border-gray-300">Description</th>
                                    <th className="p-2 border border-gray-300 text-right">Amount (৳)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* Income */}
                                <tr className="bg-green-50">
                                    <td className="px-2 py-1 border border-gray-300 font-bold" rowSpan={4}>
                                        Income
                                    </td>
                                    <td className="px-2 py-1 border border-gray-300">Received from Patients</td>
                                    <td className="px-2 py-1 border border-gray-300 text-right">
                                        {report?.receivedAmount.toLocaleString()}
                                    </td>
                                </tr>
                                <tr className="bg-green-50">
                                    <td className="px-2 py-1 border border-gray-300">Due from Patients</td>
                                    <td className="px-2 py-1 border border-gray-300 text-right">
                                        {report?.due.toLocaleString()}
                                    </td>
                                </tr>
                                <tr className="bg-green-50">
                                    <td className="px-2 py-1 border border-gray-300">Commission from Hospital</td>
                                    <td className="px-2 py-1 border border-gray-300 text-right">
                                        {report?.commissionReceived.toLocaleString()}
                                    </td>
                                </tr>
                                <tr className="bg-green-100 font-semibold">
                                    <td className="px-2 py-1 border border-gray-300">Total Received Revenue</td>
                                    <td className="px-2 py-1 border border-gray-300 text-right">
                                        {totalRevenueReceived.toLocaleString()}
                                    </td>
                                </tr>

                                {/* Expenses Summary */}
                                <tr className="bg-red-50">
                                    <td className="px-2 py-1 border border-gray-300 font-bold" rowSpan={4}>
                                        Expenses
                                    </td>
                                    <td className="px-2 py-1 border border-gray-300">Refunds to Patients</td>
                                    <td className="px-2 py-1 border border-gray-300 text-right">
                                        {report?.refundAmount.toLocaleString()}
                                    </td>
                                </tr>
                                <tr className="bg-red-50">
                                    <td className="px-2 py-1 border border-gray-300">Service Cost </td>
                                    <td className="px-2 py-1 border border-gray-300 text-right">
                                        {serviceCost.toLocaleString()}
                                    </td>
                                </tr>
                                <tr className="bg-red-50">
                                    <td className="px-2 py-1 border border-gray-300">Provider Bill</td>
                                    <td className="px-2 py-1 border border-gray-300 text-right">
                                        {report?.providerBill.toLocaleString()}
                                    </td>
                                </tr>
                                <tr className="bg-red-100 font-semibold">
                                    <td className="px-2 py-1 border border-gray-300">Subtotal Expenses</td>
                                    <td className="px-2 py-1 border border-gray-300 text-right">
                                        {totalExpensesExclOther.toLocaleString()}
                                    </td>
                                </tr>

                                {/* Net Profit Before Other */}
                                <tr className="bg-blue-50 font-bold text-base">
                                    <td className="px-2 py-1 border border-gray-300 text-blue-800" colSpan={2}>
                                        Net Profit (Before Other Expenses)
                                    </td>
                                    <td className="px-2 py-1 border border-gray-300 text-right text-blue-800">
                                        {netProfitBeforeOther.toLocaleString()}
                                    </td>
                                </tr>

                                {/* Other Expenses */}
                                <tr className="bg-yellow-50">
                                    <td className="px-2 py-1 border border-gray-300 font-bold" rowSpan={report?.otherExpensesBreakdown.length + 1}>
                                        Other Expenses
                                    </td>
                                    <td className="px-2 py-1 border border-gray-300">{report?.otherExpensesBreakdown[0]?.name}</td>
                                    <td className="px-2 py-1 border border-gray-300 text-right">
                                        {report?.otherExpensesBreakdown[0]?.amount.toLocaleString()}
                                    </td>
                                </tr>
                                {report?.otherExpensesBreakdown.slice(1).map((exp, idx) => (
                                    <tr key={idx} className="bg-yellow-50">
                                        <td className="px-2 py-1 border border-gray-300">{exp.name}</td>
                                        <td className="px-2 py-1 border border-gray-300 text-right">
                                            {exp.amount.toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                                <tr className="bg-yellow-100 font-semibold">
                                    <td className="px-2 py-1 border border-gray-300" colSpan={report?.otherExpensesBreakdown.length > 0 ? 1 : 2}>Total Other Expenses</td>
                                    <td className="px-2 py-1 border border-gray-300 text-right">
                                        {totalOtherExpenses.toLocaleString()}
                                    </td>
                                </tr>

                                {/* Final Net Profit */}
                                <tr className="bg-blue-200 font-bold text-lg">
                                    <td className="px-2 py-1 border border-gray-300 text-blue-900" colSpan={2}>
                                        Final Net Profit
                                    </td>
                                    <td className="px-2 py-1 border border-gray-300 text-right text-blue-900">
                                        {netProfit.toLocaleString()}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div className="print:flex hidden justify-between whitespace-nowrap pt-10 italic">
                        <span className="text-xs">
                            Print On: {format(new Date(), "dd/MM/yyyy p")}
                        </span>
                        <span className="text-xs">Print By: {user ? user?.name : ""}</span>
                        <span className="text-xs">Powered By: medisoftit.com</span>
                    </div>
                </div>
                {/* Mobile Layout: stacked cards for vertical scroll only */}
                <div className="md:hidden space-y-4 mb-6">
                    {/* Income Card */}
                    <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-lg shadow">
                        <h3 className="font-semibold text-lg text-green-800 mb-2">Income</h3>
                        <div className="space-y-1 text-gray-700">
                            <div className="flex justify-between">
                                <span>Received from Patients</span>
                                <span>৳ {report?.receivedAmount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Due from Patients</span>
                                <span>৳ {report?.due.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Commission from Hospital</span>
                                <span>৳ {report?.commissionReceived.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between font-semibold border-t border-green-200 pt-1">
                                <span>Total Receivable</span>
                                <span>৳ {totalReceivable.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between font-semibold border-t border-blue-200 pt-1 text-blue-800">
                                <span>Total Received Revenue</span>
                                <span>৳ {totalRevenueReceived.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Expenses Card */}
                    <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg shadow">
                        <h3 className="font-semibold text-lg text-red-800 mb-2">Expenses</h3>
                        <div className="space-y-1 text-gray-700">
                            <div className="flex justify-between">
                                <span>Refunds to Patients</span>
                                <span>৳ {report?.refundAmount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Service Cost</span>
                                <span>৳ {serviceCost.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Provider Bill</span>
                                <span>৳ {report?.providerBill.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between font-semibold border-t border-red-200 pt-1">
                                <span>Subtotal Expenses</span>
                                <span>৳ {totalExpensesExclOther.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between font-semibold mt-2 border-t border-red-300 pt-1 text-red-900">
                                <span>Net Profit (Before Other)</span>
                                <span>৳ {netProfitBeforeOther.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Other Expenses Toggle */}
                    <div>
                        <button
                            className="w-full bg-yellow-100 border-l-4 border-yellow-400 p-3 rounded-lg shadow flex justify-between items-center"
                            onClick={() => setShowOtherExpenses(!showOtherExpenses)}
                        >
                            <span className="font-semibold text-yellow-800">Other Expenses</span>
                            <div className="text-yellow-800 flex items-center gap-2 justify-end">
                                {
                                    !showOtherExpenses &&
                                    <span className='font-semibold'>৳ {totalOtherExpenses.toLocaleString()}</span>
                                }
                                {showOtherExpenses ? <FaAngleUp /> : <FaAngleDown />}
                            </div>
                        </button>
                        {showOtherExpenses && (
                            <div className="mt-2 bg-yellow-50 p-4 rounded-lg shadow">
                                {report?.otherExpensesBreakdown.map((exp, idx) => (
                                    <div key={idx} className="flex justify-between mb-1 text-gray-700">
                                        <span>{exp.name}</span>
                                        <span>৳ {exp.amount.toLocaleString()}</span>
                                    </div>
                                ))}
                                <div className="flex justify-between font-semibold border-t border-yellow-200 pt-1 text-yellow-900">
                                    <span>Total Other Expenses</span>
                                    <span>৳ {totalOtherExpenses.toLocaleString()}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Final Net Profit Card */}
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg shadow text-center">
                        <h3 className="font-semibold text-lg text-blue-800 mb-1">Final Net Profit</h3>
                        <p className="text-xl font-bold text-blue-900">৳ {netProfit.toLocaleString()}</p>
                    </div>
                </div>

            </div>
        </div>
    );
};

