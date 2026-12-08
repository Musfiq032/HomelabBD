import numberToWords from '@/lib/numberToWords';
import { add, format } from 'date-fns';
import { Span } from 'next/dist/trace';
import React from 'react'
import QRCode from 'react-qr-code';

export default function Invoice({ data }: { data: any }) {

    const { ORDERID, createdAt, hospital, sampleCollectionDate, referredBy, orderItems, paymentStatus, payments, subtotal, discountAmount, discountPercent, collectionCharge, materialCost, total, receivedAmount, refundAmount, refunds, due, assignedProviders, reportMode } = data;
    const { name, age, gender, thana, address, contactNo } = data?.patient

    const ageString =
        age
            ? `${age?.year > 0 ? `${age.year}Y ` : ''}${age?.month > 0 ? `${age.month}M ` : ''}${age?.day > 0 ? `${age.day}D` : ''}`
            : '';

    return (
        <div>

            <div className="bg-white rounded-sm mx-auto min-h-screen flex flex-col justify-between invoice  py-3">
                <div className='px-4'>

                    {/* Compact header with optimized QR placement */}
                    <header className="flex justify-between items-start p-3 bg-green-100 text-green-950 -mx-4 border-b-2 border-green-200">
                        {/* Left side - Logo and company info */}
                        <div className="flex items-center flex-1 min-w-0">
                            <div className="h-14 w-14 p-0.5 bg-white mr-2 flex-shrink-0">
                                <img
                                    src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/static/logo.png`}
                                    alt="logo"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                            <div className='leading-none truncate'>
                                <h1 className="text-lg font-bold truncate">HOMELAB BD</h1>
                                <p className="text-xs">Medical Sample Collection Service</p>
                                <p className="text-[10px]">Agargaon, Dhaka-1207</p>
                            </div>
                        </div>

                        {/* Right side - QR and invoice info */}
                        <div className="flex items-start gap-1 flex-shrink-0">
                            {/* Invoice info now above QR to save horizontal space */}
                            <div className="text-right text-nowrap">
                                <p className="text-sm">Invoice #HL-<span className='font-bold text-base'>{ORDERID}</span></p>
                                <p className="text-xs">Date: {format(createdAt, "dd-MMM-yyyy")}</p>
                            </div>

                            {/* Compact QR code */}
                            <div className="h-16 w-16 bg-white p-0.5 flex items-center justify-center">
                                <QRCode
                                    size={120}
                                    value={'https://www.homelabbd.com'}
                                    className="h-full w-full"
                                />
                            </div>
                        </div>
                    </header>

                    <div className="p-2 grid grid-cols-7 gap-2 leading-tight text-[12px] border-b border-gray-500">
                        <div className='col-span-4'>
                            <h2 className="font-semibold mb-1">Patient Details</h2>
                            <p className='capitalize'><strong>{name}</strong> {ageString && <span>({ageString}/{gender?.charAt(0)})</span>}</p>
                            <p className='font-bold'>Contact: {contactNo}</p>
                            <p>{address}{thana ? `, ${thana}` : ''} </p>
                        </div>
                        <div className='col-span-3'>
                            <h2 className="font-semibold mb-1">Send to: </h2>
                            <p><strong>{hospital?.name}</strong></p>
                            <p className='capitalize'>Report: {reportMode === 'both' ? 'Both(Hard and soft copy)' : reportMode}</p>
                            <p>Collected: <span id="collection-date"></span> {assignedProviders?.length > 0 && format(assignedProviders[assignedProviders.length - 1]?.scheduledDate, "dd-MM-yyyy")}</p>
                            {/* <p>Collected: <span id="collection-date"></span> {format(new Date(sampleCollectionDate), "dd-MM-yyyy")}</p> */}
                            <p>Phlebotomist: {assignedProviders?.length > 0 && assignedProviders[assignedProviders.length - 1]?.provider?.name}</p>

                        </div>
                    </div>
                    {/*//End of header and patiet info */}

                    <div className="p-2">
                        <table className="w-full leading-tight text-[13px] border border-gray-300">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="border border-gray-300 py-0.5 px-1.5 w-5 text-center">#</th>
                                    <th className="border border-gray-300 py-0.5 px-1.5 text-left">Description</th>
                                    <th className="border border-gray-300 py-0.5 px-1.5 text-left">Report Date</th>
                                    <th className="border border-gray-300 py-0.5 px-1.5 text-right">Amount (৳)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    data?.package &&
                                    <tr className='border-b border-gray-100'>
                                        <td className='border border-gray-300 p-0.5 px-1.5 font-bold' colSpan={10} > Package: {data?.package?.name}</td>
                                    </tr>
                                }
                                {
                                    orderItems?.map((item: any, index: number) => <tr key={index} className="border-b border-gray-100">
                                        <td className='px-1.5 py-px border border-gray-300 text-center'>{index + 1}.</td>
                                        <td className='px-1.5 py-px border border-gray-300'>{item?.service}</td>
                                        <td className='px-1.5 py-px border border-gray-300'>
                                            {format(
                                                add(new Date(sampleCollectionDate), {
                                                    days: item?.servicePeriod,
                                                }),
                                                "dd/MM/yyyy"
                                            )}
                                        </td>
                                        <td className="px-1.5 py-px border border-gray-300 text-right">{item?.price}</td>
                                    </tr>)
                                }
                            </tbody>
                        </table>
                    </div>

                    <div className="p-2 border-t border-gray-500">
                        <div className="flex justify-between items-center">
                            <div className="w-1/2 ml-auto">
                                <div className={`text-lg font-bold border-4 border-double rounded px-2 py-1 inline-block capitalize text-center min-w-28 ${paymentStatus === 'canceled' ? 'text-red-600 border-red-600' : 'text-green-600 border-green-600'}`}>
                                    {paymentStatus === 'unpaid' ? 'Cash on Delivery' : paymentStatus}
                                </div>
                            </div>
                            <div className="w-48">
                                <table className="w-full leading-tight text-[13px]">
                                    <tbody>
                                        <tr>
                                            <td>Subtotal:</td>
                                            <td className="text-right">
                                                {(subtotal?.toFixed()).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>Discount ({discountPercent?.toFixed()}%):</td>
                                            <td className="text-right">
                                                {discountAmount?.toFixed()?.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>Collection Charges:</td>
                                            <td className="text-right">{collectionCharge}</td>
                                        </tr>
                                        <tr>
                                            <td>Material Cost:</td>
                                            <td className="text-right">{materialCost}</td>
                                        </tr>

                                        <tr className="font-bold text-blue-800 border-t">
                                            <td>Total:</td>
                                            <td className="text-right">
                                                {total?.toFixed()?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </td>
                                        </tr>

                                        {typeof receivedAmount === 'number' && (
                                            <tr>
                                                <td>Received:</td>
                                                <td className="text-right text-green-700 font-semibold">
                                                    {receivedAmount?.toFixed()}
                                                </td>
                                            </tr>
                                        )}

                                        {refundAmount > 0 && (
                                            <tr>
                                                <td>Refund:</td>
                                                <td className="text-right text-yellow-600 font-semibold">
                                                    {refundAmount?.toFixed().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </td>
                                            </tr>
                                        )}

                                        {typeof due === 'number' && (
                                            <tr>
                                                <td>Due:</td>
                                                <td className="text-right text-red-600 font-semibold">
                                                    {due?.toFixed()}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>

                            </div>
                        </div>
                    </div>
                    <p className='text-sm'>
                        In word: <em>Taka {numberToWords(parseInt(total))} Only</em>
                    </p>

                    {
                        payments && payments?.length > 0 &&
                        <div className="mb-1">
                            <h4 className="font-bold text-xs mt-3 mb-1">
                                Total Received:
                            </h4>
                            <table className="table-auto">
                                <tbody>
                                    {
                                        payments.map((payment: any, index: number) => (
                                            <tr key={payment._id}>
                                                <td className="text-xs whitespace-nowrap pr-2">
                                                    {index + 1}.{" "}
                                                    {payment?.createdAt &&
                                                        format(new Date(payment?.createdAt), "dd/MM/yyyy p")}
                                                </td>
                                                <td className="text-xs whitespace-nowrap px-2">
                                                    By: {payment?.createdBy[0] ? (payment?.createdBy[0]?.name).slice(0, 17) : ''}
                                                    {payment?.createdBy[0] ? (payment?.createdBy[0]?.name).length > 17 && "..." : ''}
                                                </td>
                                                <td className="text-xs whitespace-nowrap px-2">
                                                    Amount: {payment?.amount.toFixed(2)}
                                                </td>
                                                <td className="text-xs whitespace-nowrap">
                                                    {payment?.paymentMethod}
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    }
                    {refunds && refunds.length > 0 && (
                        <div>
                            <h4 className="font-bold text-xs mt-3 mb-1">
                                Total Refund:
                            </h4>

                            <table className="table-auto">
                                <tbody>
                                    {refunds.map((refund: any) => (
                                        <tr key={refund._id}>
                                            <td className="text-xs whitespace-nowrap pr-2">
                                                {refund?.createdAt &&
                                                    format(new Date(refund?.createdAt), "dd/MM/yyyy p")}
                                            </td>
                                            <td className="text-xs whitespace-nowrap px-2">
                                                By: {(refund?.createdBy[0]?.name).slice(0, 17)}
                                                {(refund?.createdBy[0]?.name).length > 17 && "..."}
                                            </td>
                                            <td className="text-xs whitespace-nowrap px-2">
                                                Amount: {refund?.amount.toFixed(2)}
                                            </td>
                                            <td className="text-xs whitespace-nowrap">
                                                {refund?.refundMethod}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Footer optimized for A5 paper */}
                <footer className="mt-2 bg-blue-50 w-full">
                    <div className="pt-3 px-4 text-[10px] text-center grid grid-cols-3 gap-1">
                        {/* Left Column */}
                        <div className="text-left col-span-2">
                            <p className="font-bold text-blue-900 mb-0 text-xs">ঘরে বসে প্যাথলজি পরীক্ষা করুন</p>
                            <p className="font-bold text-blue-900 text-[10px] mb-0.5">
                                ✓ 100% Reliable ✓ Certified Professionals ✓ Reports in 24-72 Hours
                            </p>

                            <div className="mb-1">
                                <p className="font-semibold text-xs">Download report: <span className="text-blue-900 underline">homelabbd.com/report-login</span></p>
                                <p className="text-[9px]">(Use invoice and phone number to download)</p>
                                <p className="text-[10px] italic">* Reports available for 1 month</p>
                            </div>
                        </div>

                        {/* Right Column */}
                        <div className="text-right flex flex-col justify-between col-span-1">
                            <div className="flex justify-end gap-2 pt-2">
                                <a href="https://www.facebook.com/homelabbd/" target="_blank" rel="noopener noreferrer">
                                    <svg className="w-4 h-4 text-blue-900" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                                    </svg>
                                </a>
                                <a href="https://www.youtube.com/@HomelabBD" target="_blank" rel="noopener noreferrer">
                                    <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                                    </svg>
                                </a>
                                <a href="https://wa.me/8801337460997" target="_blank" rel="noopener noreferrer">
                                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                    </svg>
                                </a>
                            </div>

                            <div className='leading-tight'>
                                <p className="text-blue-950 font-bold">Contact:</p>
                                <p className="text-blue-950">Ref: {referredBy || 'Self'}</p>
                                <p className="text-blue-950">+880 1337-460997</p>
                                <p className="text-blue-950">www.homelabbd.com</p>
                            </div>
                        </div>
                    </div>

                    {/* Full width border */}
                    <div className="border-t border-blue-200 mx-4"></div>

                    {/* Full width footer note */}
                    <p className="text-[8px] text-center px-4 py-1 text-gray-600">
                        Thank you for choosing HomeLab. For any queries, please contact our customer support.
                    </p>
                </footer>

            </div>
        </div>
    )
}
