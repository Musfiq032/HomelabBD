"use client";

import { deleteReport } from "@/api-services/report/deleteReport";
import Table from "@/components/ui/table/Table";
import tagRevalidate from "@/lib/tagRevalidate";
import { format } from "date-fns";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import Swal from "sweetalert2";

export default function ReportTable({
  reports,
  totalPages,
  limit,
}: {
  reports: any[];
  totalPages: number;
  limit: number;
}) {
  const pathname = usePathname();

  const handleDelete = (rowKey: any) => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await deleteReport(rowKey);
        await tagRevalidate('report');
      }
    });
  };

  const handlePrintReport = (reportUrl: string) => {
    // Simple solution - just open PDF in new tab
    window.open(`${process.env.NEXT_PUBLIC_API_URL}/uploads/${reportUrl}`, '_blank');
  };

  const columns = [
    {
      key: "ORDERID",
      label: "Order ID",
    },
    {
      key: "createdAt",
      label: "Entry",
      render: (row: any) => (
        <div className="leading-tight">
          <p className="text-nowrap">{format(row?.createdAt, "dd/MM/yyyy p")} </p>
          <p className="text-nowrap text-[13px] text-gray-600">By: {row?.createdBy?.name} </p>
        </div>
      ),
    },
    {
      key: "services",
      label: "Test Name",
      customClass: "min-w-[180px]",
      render: (row: any) => (
        <ul className='pl-4 list-disc'>
          {row?.services?.map((item: any) => (
            <li key={item?.service} className='leading-none whitespace-nowrap print:whitespace-normal'>
              {item?.name}
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: "patient",
      label: "Patient Info",
      customClass: "min-w-[180px]",
      render: (row: any) => {
        const name = row?.order?.patient?.name || 'Walk-in';
        const age = row?.order?.patient?.age;
        const gender = row?.order?.patient?.gender?.charAt(0)?.toUpperCase();

        const ageString = age
          ? `${age?.year ? `${age.year}Y ` : ''}${age?.month ? `${age.month}M ` : ''}${age?.day ? `${age.day}D` : ''}`
          : '';

        return (
          <div className="flex items-baseline gap-2 overflow-hidden">
            <span className="font-medium text-gray-900 truncate max-w-40">
              {name}
            </span>
            <span className="text-xs text-gray-500 whitespace-nowrap">
              {ageString} {gender && `• ${gender}`}
            </span>
          </div>
        );
      },
    },
    {
      key: "Action",
      label: "Action",
      render: (row: any) => (
        <div className="flex space-x-2">
          <button
            onClick={() => handlePrintReport(row?.reportURL)}
            className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-md text-sm hover:bg-blue-100 transition-colors border border-blue-200 flex items-center gap-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print
          </button>
          <button
            onClick={() => handleDelete(row?._id)}
            className="px-3 py-1.5 bg-red-50 text-red-600 rounded-md text-sm hover:bg-red-100 transition-colors border border-red-200 flex items-center gap-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="px-3">
      <div className="pt-3 border-b border-b-gray-200 flex space-x-6">
        <Link
          href="/user/diagnostic-report"
          className={`relative pb-3 px-1 transition-colors duration-200 text-sm font-medium ${pathname === "/user/diagnostic-report"
            ? "text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Pending Reports
        </Link>
        <Link
          href="/user/uploaded-diagnostic-report"
          className={`relative pb-3 px-1 transition-colors duration-200 text-sm font-medium ${pathname === "/user/uploaded-diagnostic-report"
            ? "text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Completed Reports
        </Link>
      </div>

      <Table
        title="Completed Reports"
        caption={
          <div>
            <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <div className="hidden print:flex items-baseline justify-center gap-1">
              <h2 className="text-black text-xl font-bold">
                Completed Reports
              </h2>
            </div>
          </div>
        }
        columns={columns}
        data={reports}
        uniqueKey="_id"
        customTfClass="text-right whitespace-nowrap"
        customTdClass="py-0.5 print:py-0"
        responsive
        searchServer
        searchPlaceholder={"By order id & patient info"}
        sort
        print
        tableHover
        tableHeightClass="2xl:h-[calc(100vh-210px)] h-[calc(100vh-205px)]"
        pagination
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
      />
    </div>
  );
}