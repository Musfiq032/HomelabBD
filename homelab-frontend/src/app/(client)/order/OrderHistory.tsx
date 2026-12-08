'use client';

import { RateModal } from '@/components/homelab/RateModal';
import Button from '@/components/ui/button/Button';
import Pagination from '@/components/ui/Pagination';
import { toFixedIfNecessary } from '@/helpers/toFixedIfNecessary';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React, { useState, useTransition } from 'react';
import { FaChevronDown, FaChevronUp, FaHospital, FaFileMedical, FaMoneyBillWave, FaCheckCircle, FaClock, FaTimesCircle, FaUserMd, FaFileAlt, FaFileDownload, FaStar, } from 'react-icons/fa';
import { FaFlask, FaHeadset, FaUserInjured } from 'react-icons/fa6';

const OrderHistory = ({ orders, total, limit, totalPages }: { orders: any, total: any, limit: any, totalPages: any }) => {

  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState('all');

  // loading implement
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Next.js hooks for search params and routing
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const router = useRouter()

  // handle rate modal
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const handleOpenRateModal = (orderId: string) => {
    setSelectedOrderId(orderId);
    setIsRateModalOpen(true);
  };


  const handlePrintReport = (ORDERID: any, contactNo: any) => {
    const encodedORDERID = encodeURIComponent(JSON.stringify(ORDERID));
    const encodedContactNo = encodeURIComponent(JSON.stringify(contactNo));
    router.push(`/report-login?ORDERID=${encodedORDERID}&contactNo=${encodedContactNo}`);
  }

  // Debounced search handler
  const handleFilter = async (key: string, velue: string) => {
    const params = new URLSearchParams(searchParams);
    if (velue.trim()) {
      params.set(key, velue);
      params.set("page", "1");
    } else {
      params.delete("key");
      params.delete("page");
    }

    startTransition(() => {
      replace(`${pathname}?${params.toString()}`);
    });

  };

  // delete all filters
  const handleDeleteAllFilters = () => {
    const params = new URLSearchParams(searchParams);
    params.delete('status');
    params.delete('page');
    startTransition(() => {
      replace(`${pathname}?${params.toString()}`);
    });
  }

  const toggleOrder = (orderId: string) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
    } else {
      setExpandedOrder(orderId);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'confirmed':
        return 'bg-blue-100 text-blue-700';
      case 'sample-collected':
        return 'bg-green-100 text-green-700';
      case 'assigned-provider':
        return 'bg-orange-100 text-orange-700';
      case 'report-delivered':
        return 'bg-purple-100 text-purple-700';
      case 'complete':
        return 'bg-green-100 text-green-700';
      case 'canceled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <FaClock className="text-yellow-500 mr-1" />;
      case 'confirmed':
        return <FaCheckCircle className="text-blue-500 mr-1" />;
      case 'assigned-provider':
        return <FaUserMd className="text-indigo-500 mr-1" />;
      case 'sample-collected':
        return <FaFlask className="text-orange-500 mr-1" />;
      case 'processing':
        return <FaFlask className="text-purple-500 mr-1" />;
      case 'report-delivered':
        return <FaFileAlt className="text-purple-700 mr-1" />;
      case 'complete':
        return <FaCheckCircle className="text-green-500 mr-1" />;
      case 'canceled':
        return <FaTimesCircle className="text-red-500 mr-1" />;
      default:
        return null;
    }
  };

  const getPaymentColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'unpaid':
        return 'bg-yellow-100 text-yellow-800';
      case 'partial-paid':
        return 'bg-orange-100 text-orange-800';
      case 'discount-paid':
        return 'bg-blue-100 text-blue-800'; // Different from paid to distinguish
      case 'canceled':
        return 'bg-red-100 text-red-800';
      case 'free':
        return 'bg-purple-100 text-purple-800';
      case 'refunded':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const statusFilters = [
    { key: 'pending', label: 'Pending', bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border border-yellow-200' },
    { key: 'confirmed', label: 'Confirmed', bg: 'bg-blue-100', text: 'text-blue-800', border: 'border border-blue-200' },
    { key: 'assigned-provider', label: 'Assigned', bg: 'bg-orange-100', text: 'text-orange-800', border: 'border border-orange-200' },
    { key: 'sample-collected', label: 'Sample Collected', bg: 'bg-green-100', text: 'text-green-800', border: 'border border-green-200' },
    { key: 'report-delivered', label: 'Delivered', bg: 'bg-purple-100', text: 'text-purple-800', border: 'border border-purple-200' },
    { key: 'complete', label: 'Complete', bg: 'bg-green-100', text: 'text-green-800', border: 'border border-green-200' },
    { key: 'canceled', label: 'Cancelled', bg: 'bg-red-100', text: 'text-red-800', border: 'border border-red-200' },
  ];

  return (
    <>
      <div className="min-h-screen bg-gray-100 py-6">
        <div className='max-w-4xl mx-auto'>
          <div className="container mx-auto px-4">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Order History</h1>
              <p className="text-gray-600 mt-1">View your diagnostic test orders</p>
            </div>


            {/*  Filters */}
            <div className="mb-4">
              <div className="flex space-x-2 overflow-x-auto pb-1 md:overflow-visible">
                <button
                  onClick={() => { setActiveFilter('all'); handleDeleteAllFilters() }}
                  className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition 
            ${activeFilter === 'all'
                      ? `bg-primary text-white`
                      : 'bg-white border border-gray-300 text-gray-700'}`}
                >
                  All
                </button>
                {statusFilters.map((filter) => (
                  <button
                    key={filter.key}
                    onClick={() => { setActiveFilter(filter.key); handleFilter('status', filter?.key) }}
                    className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition 
            ${activeFilter === filter.key
                        ? `${filter.bg} ${filter.text} ${filter.border}`
                        : 'bg-white border border-gray-300 text-gray-700'}`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>


            {isPending || isLoading ? (
              <div className="flex justify-center items-center h-48">
                <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
              </div>
            ) : (
              orders.length > 0 ? (
                <div className="space-y-2">

                  {/* Order List */}
                  {orders.map((order: any) => (
                    <div
                      key={order?._id}
                      className="bg-white border rounded-lg border-gray-200 hover:border-blue-300  transition-all overflow-hidden"
                    >
                      <div className="cursor-pointer" onClick={() => toggleOrder(order?._id)}>
                        {/* Desktop Layout */}
                        <div className="hidden md:grid grid-cols-12 gap-4 p-4 items-center">
                          <div className="col-span-3 flex items-center">
                            <div className="bg-blue-50 p-2 rounded-lg mr-4">
                              <FaFileMedical className="text-blue-600 text-lg" />
                            </div>
                            <div>
                              <div className="text-gray-500 text-sm">{new Date(order?.createdAt)?.toLocaleDateString()}</div>
                              <div className="font-medium text-gray-800">#{order?.ORDERID}</div>
                            </div>
                          </div>

                          <div className="col-span-2">
                            <div className="text-gray-500 text-sm">Hospital</div>
                            <div className="font-medium text-gray-800 truncate" title={order?.hospital?.name || 'N/A'}>{order?.hospital?.name || 'N/A'}</div>
                          </div>

                          <div className="col-span-2">
                            <div className="text-gray-500 text-sm">Total</div>
                            <div className="font-semibold text-gray-800">৳{toFixedIfNecessary(order?.total, 2)}</div>
                          </div>

                          <div className="col-span-2">
                            <div className="text-gray-500 text-sm">Payment</div>
                            <div>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentColor(order?.paymentStatus)}`}>
                                {order?.paymentStatus}
                              </span>
                            </div>
                          </div>

                          <div className="col-span-3 flex items-center justify-end">
                            <div className="flex items-center">
                              {getStatusIcon(order?.status)}
                              <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize text-nowrap ${getStatusColor(order?.status)}`}>
                                {order?.status === 'assigned-provider' ? 'Phlebotomist assigned' : order?.status}
                              </span>
                            </div>
                            <div className="ml-4 text-gray-400">
                              {expandedOrder === order?._id ? (
                                <FaChevronUp className="text-sm" />
                              ) : (
                                <FaChevronDown className="text-sm" />
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Mobile Layout */}
                        <div className="md:hidden p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex items-start gap-3">
                              <div className="bg-blue-50 p-2 rounded-lg">
                                <FaFileMedical className="text-blue-600 text-sm" />
                              </div>
                              <div>
                                <div className="text-gray-500 text-xs">{new Date(order?.createdAt)?.toLocaleDateString()}</div>
                                <div className="font-medium text-gray-800 text-sm">#{order?.ORDERID}</div>
                                <div className="mt-1">
                                  <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${getPaymentColor(order?.paymentStatus)}`}>
                                    {order?.paymentStatus}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-gray-800 text-base">৳{toFixedIfNecessary(order?.total, 2)}</div>
                              <div className="mt-1 flex items-center justify-end">
                                {getStatusIcon(order?.status)}
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ml-1 capitalize text-center ${getStatusColor(order?.status)}`}>
                                  {order?.status === 'assigned-provider' ? 'Phlebotomist assigned' : order?.status}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-100">
                            <div className="text-gray-500 text-sm truncate max-w-[180px] flex items-top">
                              <FaHospital className="text-blue-500 mr-2 text-sm mt-0.5" /> {order?.hospital?.name || 'N/A'}
                            </div>
                            <div className="text-gray-400">
                              {expandedOrder === order?._id ? (
                                <FaChevronUp className="text-xs" />
                              ) : (
                                <FaChevronDown className="text-xs" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Expanded Details */}
                      {expandedOrder === order?._id && (
                        <div className="border-t border-gray-100 sm:px-4 py-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Left Column */}
                            <div className="space-y-4">
                              <div className="bg-gray-50 p-4 rounded-lg md:block hidden">
                                <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                                  <FaHospital className="text-blue-500 mr-2 text-sm" />
                                  Hospital Details
                                </h3>
                                <div className="text-sm text-gray-700">
                                  <div className="font-medium">{order?.hospital?.name || 'N/A'}</div>
                                  {order?.hospital?.address && (
                                    <div className="mt-1">{order?.hospital.address}</div>
                                  )}
                                </div>
                              </div>

                              <div className="bg-gray-50 p-4 rounded-lg">
                                <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                                  <FaUserInjured className="text-blue-500 mr-2 text-sm" />
                                  Patient Info
                                </h3>
                                <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                                  <div className='col-span-2'><span className="text-gray-500">Name:</span> {order?.patient.name}</div>
                                  <div><span className="text-gray-500">Gender:</span> {order?.patient.gender}</div>
                                  <div><span className="text-gray-500">Age:</span> {order?.patient.age.year}y {order?.patient.age.month}m</div>
                                  <div className='col-span-2'><span className="text-gray-500">Contact:</span> {order?.patient.contactNo}</div>
                                  <div className="col-span-2">
                                    <span className="text-gray-500">Address:</span> {order?.patient.address}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-4">
                              <div className="bg-gray-50 p-4 rounded-lg">
                                <div className='mb-3'>
                                  <h3 className="font-semibold text-gray-800 mb-1 text-base">Tests Ordered</h3>
                                  {
                                    order?.package &&
                                    <h3 className="font-medium text-indigo-800 text-sm">Package: {order?.package?.name}</h3>
                                  }
                                </div>
                                <div className="space-y-1 max-h-60 overflow-y-auto pr-2">
                                  {order?.orderItems.map((item: any, index: any) => (
                                    <div
                                      key={index}
                                      className="flex justify-between items-center px-2 py-0.5 text-base border-b border-gray-200"
                                    >
                                      <span className="text-gray-700">{item.service}</span>
                                      <span className="font-medium text-gray-800">৳{item.price}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div className="bg-gray-50 p-4 rounded-lg">
                                <h3 className="font-semibold text-gray-800 mb-3 flex items-center text-base">
                                  <FaMoneyBillWave className="text-blue-500 mr-2 text-sm" />
                                  Payment Summary
                                </h3>
                                <div className="space-y-0.5 text-base">
                                  <div className="flex justify-between py-1 border-b border-gray-200">
                                    <span className="text-gray-500">Subtotal</span>
                                    <span className="font-medium">৳{toFixedIfNecessary(order?.subtotal, 2)}</span>
                                  </div>
                                  <div className="flex justify-between py-1 border-b border-gray-200">
                                    <span className="text-gray-500">Discount</span>
                                    <span className="text-red-500">-৳{toFixedIfNecessary(order?.discountAmount, 2)}</span>
                                  </div>
                                  <div className="flex justify-between py-1 border-b border-gray-200">
                                    <span className="text-gray-500">Collection Charge</span>
                                    <span>৳{order?.collectionCharge}</span>
                                  </div>
                                  <div className="flex justify-between py-1 border-b border-gray-200">
                                    <span className="text-gray-500">Material Cost</span>
                                    <span>৳{order?.materialCost}</span>
                                  </div>
                                  <div className="flex justify-between py-2 font-medium text-gray-800">
                                    <span>Total</span>
                                    <span>৳{toFixedIfNecessary(order?.total, 2)}</span>
                                  </div>
                                  <div className="flex justify-between py-1 text-green-600">
                                    <span>Paid</span>
                                    <span>৳{toFixedIfNecessary(order?.receivedAmount, 2)}</span>
                                  </div>
                                  {
                                    order?.refundAmount > 0 &&
                                    <div className="flex justify-between py-1 text-red-600">
                                      <span>Refund</span>
                                      <span>৳{toFixedIfNecessary(order?.refundAmount, 2)}</span>
                                    </div>
                                  }
                                  <div className="flex justify-between py-1 text-red-500">
                                    <span>Due</span>
                                    <span>৳{toFixedIfNecessary(order?.due, 2)}</span>
                                  </div>
                                </div>
                              </div>


                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:px-0 px-4">
                            <button onClick={() => handlePrintReport(order?.ORDERID, order?.patient?.contactNo)} className="px-4 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors text-base font-medium flex-1 flex items-center justify-center gap-2 cursor-pointer">
                              <FaFileDownload />
                              Print Report
                            </button>
                            {order?.status === 'complete' && (order?.rating ? order?.rating === 0 : true) ?
                              <button
                                onClick={() => handleOpenRateModal(order?.ORDERID)}
                                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors text-base font-medium flex-1 flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <FaStar />
                                Rate Service
                              </button>
                              :

                              order?.status !== 'complete' ?
                                <Link href="tel:+8801337460997" className="px-4 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg transition-colors text-base font-medium flex-1 flex items-center justify-center gap-2">
                                  <FaHeadset />
                                  Contact Support
                                </Link> :
                                ""

                            }
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <FaFileMedical className="text-gray-500 text-xl" />
                  </div>
                  <h3 className="text-base font-medium text-gray-900 mb-1">No orders found</h3>
                  <p className="text-gray-600 text-sm max-w-md mx-auto">
                    Do not find any diagnostic test orders with this category.
                  </p>
                  <Link href="/diagnostic" className="mt-3 px-4 py-2 bg-blue-200 text-blue-600 rounded-lg hover:bg-blue-500 hover:text-white text-sm inline-block font-medium">
                    Book a Test
                  </Link>
                  <Button onClick={() => { setActiveFilter('all'); handleDeleteAllFilters() }} className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm inline-block ml-2">
                    Clear Filter
                  </Button>
                </div>
              )
            )}


            {/* pagination start */}
            <div className='mt-6'>
              <Pagination
                limit={limit}
                total={total}
                totalPages={totalPages}
                baseLimit={6}
                onPendingChange={setIsLoading} // 👈 pass state handler
              />
            </div>
            {/* End of pagination */}


          </div>
        </div>
      </div >

      <RateModal
        isOpen={isRateModalOpen}
        onClose={() => setIsRateModalOpen(false)}
        orderId={selectedOrderId || ''}
      />
    </>
  );
};

export default OrderHistory;