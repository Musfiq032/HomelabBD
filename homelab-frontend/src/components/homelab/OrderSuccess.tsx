'use client';

import calculateAmountToPercentage from '@/helpers/calculateAmountToPercentage';
import Link from 'next/link';
import {
    FaCheckCircle,
    FaHome,
    FaShoppingCart,
    FaClock,
    FaMapMarkerAlt,
    FaCreditCard,
    FaMoneyBillWave,
} from 'react-icons/fa';

type OrderSuccessProps = {
    data: any;
};

export default function OrderSuccess({ data }: OrderSuccessProps) {
    return (
        <div className="flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 px-4 2xl:py-12 lg:py-8 py-4">
            <div className="w-full max-w-5xl">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col lg:flex-row">
                    {/* Left Column */}
                    <div className="w-full lg:w-2/3 border-b lg:border-b-0 lg:border-r border-gray-100">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-green-400 to-emerald-600 p-6 text-center">
                            <div className="relative inline-block mb-4">
                                <FaCheckCircle className="text-white w-16 h-16 mx-auto animate-pulse" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-16 h-16 rounded-full bg-green-400 animate-ping opacity-40"></div>
                                </div>
                            </div>
                            <h1 className="text-2xl font-bold text-white mb-2">Order Success!</h1>
                            <p className="text-white/90">Thank you for your order. We've sent confirmation to your phone.</p>
                        </div>

                        {/* Order Info */}
                        <div className="p-6 space-y-4">
                            {/* Order Summary */}
                            <div className="flex justify-between items-center mb-4">
                                <div>
                                    <h2 className="font-bold text-gray-900 text-lg">Order Summary</h2>
                                    <p className="text-sm text-gray-500">ID: #{data?.ORDERID}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-gray-500 text-sm">Total</p>
                                    <p className="font-bold text-emerald-600 text-xl">৳{data?.total?.toFixed()}</p>
                                </div>
                            </div>

                            {/* Tests with Optional Package Name */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="flex items-center text-gray-600 mb-2">
                                    <FaShoppingCart className="mr-2 text-blue-500" />
                                    <span className="font-medium">Tests</span>
                                </div>

                                {data?.package && (
                                    <div className="mb-2 text-sm font-semibold text-indigo-600">
                                        Package: {data?.package?.name}
                                    </div>
                                )}

                                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                    {data?.orderItems?.map((item: any, idx: number) => (
                                        <div key={idx} className="flex justify-between text-sm">
                                            <span className="text-gray-700">{item.service}</span>
                                            <span className="font-medium">৳{item.price}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Collection Date */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="flex items-center text-gray-600 mb-2">
                                    <FaClock className="mr-2 text-blue-500" />
                                    <span className="font-medium">Collection Date</span>
                                </div>
                                <p className="text-gray-700">
                                    {new Date(data?.sampleCollectionDate).toLocaleDateString('en-GB', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })}
                                </p>
                            </div>

                            {/* Address */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="flex items-center text-gray-600 mb-2">
                                    <FaMapMarkerAlt className="mr-2 text-blue-500" />
                                    <span className="font-medium">Collection Address</span>
                                </div>
                                <p className="text-gray-700">{data?.patient?.address}</p>
                            </div>

                        </div>
                    </div>

                    {/* Right Column: Sticky Payment Summary with Hospital Info */}
                    <div className="w-full lg:w-1/3 bg-gray-50 lg:pl-6">
                        <div className="sticky top-6 p-6 space-y-6">
                            {/* Hospital Info */}
                            <div className="flex items-center gap-4">
                                <img
                                    src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${data?.hospital?.imgURL}`}
                                    alt={data?.hospital?.name}
                                    className="w-12 h-12 rounded-md object-cover border"
                                />
                                <div>
                                    <p className="text-sm text-gray-500">Hospital</p>
                                    <h2 className="font-semibold text-gray-800">{data?.hospital?.name}</h2>
                                </div>
                            </div>

                            <h2 className="font-bold text-gray-800 text-lg flex items-center mt-6">
                                <FaMoneyBillWave className="mr-2 text-green-500" />
                                Payment Summary
                            </h2>

                            <div className="space-y-3 text-sm text-gray-700">
                                <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span>৳{data?.subtotal?.toFixed()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Discount({(calculateAmountToPercentage(data?.discountAmount, data?.subtotal).toFixed())}%)</span>
                                    <span>-৳{(data?.discountAmount)?.toFixed(0)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Collection Charge</span>
                                    <span>৳{data?.collectionCharge}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Material Cost</span>
                                    <span>৳{data?.materialCost}</span>
                                </div>
                                <hr />
                                <div className="flex justify-between font-semibold text-base text-emerald-600">
                                    <span>Total</span>
                                    <span>৳{(data?.total)?.toFixed()}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>Paid</span>
                                    <span>৳{data?.receivedAmount}</span>
                                </div>
                                <div className="flex justify-between text-sm text-red-500">
                                    <span>Due</span>
                                    <span>৳{(data?.due).toFixed()}</span>
                                </div>
                            </div>


                            {/* Payment Status */}
                            <div className="rounded-lg flex items-center justify-between">
                                <div className="flex items-center text-gray-600">
                                    <FaCreditCard className="mr-2 text-blue-500" />
                                    <span className="font-medium">Payment Status</span>
                                </div>
                                <p className="text-gray-700 capitalize bg-yellow-300 px-3 py-1 rounded-full">{data?.paymentStatus || 'unpaid'}</p>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col gap-3 mt-6">
                                <Link href={`/diagnostic`} className="w-full py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-medium rounded-xl flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer">
                                    <FaShoppingCart className="mr-2" />
                                    Place Another Order
                                </Link>
                                <Link href={'/'} className="w-full py-3 bg-white text-gray-800 font-medium rounded-xl border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-all duration-300 cursor-pointer">
                                    <FaHome className="mr-2" />
                                    Back to Home
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Support Info */}
                <div className="text-center mt-6 text-sm text-gray-600">
                    <p>
                        Need help?{' '}
                        <span className="text-blue-600 font-medium">info@homelabbd.com</span>
                    </p>
                    <p>
                        or call <Link href="tel:+8801337460997" className="text-blue-600 font-medium">+880 1337-460997</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
