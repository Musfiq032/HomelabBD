'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Report() {
  const [reportData, setReportData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    const storedData = sessionStorage.getItem("reportData");
    if (storedData) {
      try {
        setReportData(JSON.parse(storedData));
      } catch (err) {
        console.error("Failed to parse report data:", err);
      }
    }
    setIsLoading(false);
  }, []);


  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <p className="text-lg text-red-500 mb-4">No report data found</p>
          <Link href="/report-login" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            Go Back to Report Login
          </Link>
        </div>
      </div>
    );
  }

  // Format date to readable format
  const formatDate = (dateString: any) => {
    const options: any = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };


  return (
    <div className="container">
      <div className="mx-auto px-4 xl:py-8 py-4 max-w-4xl">
        {/* Colorful Header Section */}
        <div className="bg-gradient-to-r from-primary to-primary-dark rounded-lg p-4 mb-4 text-white">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Medical Test Report</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm">
                <div>
                  <span className="font-medium opacity-80">Order ID:</span>
                  <span className="ml-1 font-semibold">{reportData?.ORDERID}</span>
                </div>
                <div>
                  <span className="font-medium opacity-80">Patient:</span>
                  <span className="ml-1 font-semibold truncate max-w-[180px] inline-block align-bottom">
                    {reportData?.patient?.name}
                  </span>
                </div>
                <div>
                  <span className="font-medium opacity-80">Age/Gender:</span>
                  <span className="ml-1 font-semibold">
                    {reportData?.patient?.age?.year}y, {reportData?.patient?.gender ? (reportData?.patient?.gender?.charAt(0).toUpperCase() + reportData?.patient?.gender?.slice(1)) : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>


        {/* Combined Test Report Section */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
          {/* Package Header */}
          <div className="bg-blue-50 px-4 py-3 border-b border-blue-100">
            <h2 className="text-lg font-semibold text-blue-800 flex items-center">
              <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
              {reportData?.package?.name || 'Test Report'}
            </h2>
          </div>

          {/* Reports Accordion */}
          <div className="divide-y divide-gray-100">
            {reportData?.reports.map((report: any) => {
              const reportServices = report?.services;
              const reportTests = reportData?.orderItems.filter((item: any) =>
                reportServices.includes(item.serviceId)
              );

              return (
                <div key={report?._id} className="group hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-center p-3 cursor-pointer">
                    <div className="flex items-center">
                      <svg className="w-5 h-5 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      <div>
                        <p className="font-medium text-gray-800">{formatDate(report?.createdAt)}</p>
                        <p className="text-xs text-gray-500">{reportTests.length} tests included</p>
                      </div>
                    </div>
                    <a
                      href={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${report?.reportURL}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-full flex items-center text-sm shadow-sm transition-all"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
                      </svg>
                      Print Report
                    </a>
                  </div>

                  {/* Tests Table */}
                  <div className="px-3 pb-3">
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-gray-200">
                        {reportTests.map((test: any) => (
                          <tr key={test._id} className="hover:bg-gray-50">
                            <td className="py-1 pl-7 pr-2 font-medium text-gray-700">• {test.service}</td>
                            <td className="py-1 pr-2 text-right">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${test.reportStatus === 'ready'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                {test.reportStatus === 'ready' ? (
                                  <svg className="-ml-0.5 mr-1.5 h-2 w-2 text-green-500" fill="currentColor" viewBox="0 0 8 8">
                                    <circle cx="4" cy="4" r="3" />
                                  </svg>
                                ) : (
                                  <svg className="-ml-0.5 mr-1.5 h-2 w-2 text-yellow-500" fill="currentColor" viewBox="0 0 8 8">
                                    <circle cx="4" cy="4" r="3" />
                                  </svg>
                                )}
                                {test.reportStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}

            {/* Pending Tests */}
            {reportData?.orderItems.some((item: any) =>
              !reportData?.reports.some((r: any) => r.services.includes(item.serviceId))
            ) && (
                <div className="p-4 bg-amber-50 border-t border-amber-100">
                  <h3 className="font-medium text-amber-800 flex items-center mb-2">
                    <svg className="w-4 h-4 mr-2 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                    </svg>
                    Pending Tests
                  </h3>
                  <div>
                    {reportData?.orderItems
                      .filter((item: any) =>
                        !reportData?.reports.some((r: any) =>
                          r.services.includes(item.serviceId)
                        )
                      )
                      .map((item: any) => (
                        <div key={item._id} className="flex items-center w-full justify-between bg-white px-2 py-1.5 rounded border border-amber-100">
                          <span className="text-sm text-gray-700 truncate">{item.service}</span>
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-xs rounded-full flex items-center">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            {item.reportStatus}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}


          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-4 text-xs text-gray-500 text-center">
          <p>This is an electronically generated report?. No signature is required.</p>
          <p className="mt-1">For any queries, please contact our support team.</p>
        </div>
      </div>
    </div>
  );
}