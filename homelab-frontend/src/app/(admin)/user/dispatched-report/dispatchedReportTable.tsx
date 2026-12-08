"use client";

import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import Table from "@/components/ui/table/Table";
import { printComponent } from "@/helpers/printUtility";
import tagRevalidate from "@/lib/tagRevalidate";
import React, { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import Invoice from "@/components/invoice";
import Swal from "sweetalert2";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { deleteReportDispatch } from "@/api-services/report-dispatch/deleteReportDispatch";

const pageStyle = `
  @page {
    size: A5 portrait;
    margin: 0;
  }` ;

export default function DispatchedReportTable({
  dispatchedReports,
  user,
  totalPages,
  limit,
}: {
  dispatchedReports: any[];
  user: any;
  totalPages: number;
  limit: number;
}) {
  // money receipt print
  const [isPrinting, setIsPrinting] = useState(false);
  const printRef = useRef(null);
  const [moneyReceiptData, setMoneyReceiptData] = useState();


  const pathname = usePathname();


  // print related function
  const handlePrint = async (printRef: React.RefObject<any>, pageStyle?: string) => {
    setIsPrinting(true)
    if (printRef.current) {
      // Ensure the DOM is updated and printRef is populated
      await new Promise((resolve) => setTimeout(resolve, 0));
      // Call the printComponent function
      await printComponent(printRef.current, pageStyle);
    }
  };

  useEffect(() => {
    if (isPrinting && printRef.current) {
      handlePrint(printRef, pageStyle).finally(() => {
        // Reset isPrinting after printing
        setIsPrinting(false);
      });
    }
  }, [isPrinting]);

  const handlePrintInvoice = async (ORDERID: any) => {
    const { data } = await getSingleOrderClient(ORDERID);
    if (data) {
      setMoneyReceiptData(data);
      setIsPrinting(true);
      await handlePrint(printRef, pageStyle);
    }
  };

  const handleDelete = (rowKey: any) => {
    // Implement delete logic here
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result: any) => {
      if (result.isConfirmed) {
        await deleteReportDispatch(rowKey);
        await tagRevalidate("report-dispatch");
      }
    });
  };


  const columns = [
    {
      key: "ORDERID",
      label: "ORDERID",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <button
            className="underline text-[#000186] print:no-underline cursor-pointer"
            onClick={() => handlePrintInvoice(row.ORDERID)}
          >
            {row.ORDERID}
          </button>
        );
      },
    },
    {
      key: "createdAt",
      label: "Entry",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <>
            <p className="text-nowrap">{format(row?.createdAt, "dd/MM/yyyy p")} </p>
            <p className="text-nowrap">By: {row?.createdBy?.name} </p>
          </>
        );
      },
    },
    {
      key: "patientInfo",
      label: "Patient Info",
      customClass: "max-w-52",
      render: (row: any) => {
        const name = row?.order?.patient?.name || 'Walk-in-patient';
        const age = row?.order?.patient?.age;
        const gender = row?.order?.patient?.gender?.charAt(0)?.toUpperCase();

        const ageString =
          age
            ? `${age?.year > 0 ? `${age.year}Y ` : ''}${age?.month > 0 ? `${age.month}M ` : ''}${age?.day > 0 ? `${age.day}D` : ''}`
            : '';

        return (
          <div className="leading-tight max-w-52">
            <p className="font-medium truncate">{name}</p>
            <p className="text-sm print:text-black text-gray-600 whitespace-nowrap">
              {ageString} {gender && `| ${gender}`}
            </p>
          </div>
        );
      },
    },
    {
      key: "orderItems",
      label: "Service",
      render: (row: any) => (
        <ul className='pl-4 list-disc'>
          {
            row?.orderItems?.map((item: any) => <li key={item?.service} className='leading-none whitespace-nowrap print:whitespace-normal'>{item?.service}</li>)
          }
        </ul>
      ),
    },
    {
      key: "deliveryMethod",
      label: "Delivery Method"
    },
    {
      key: "note",
      label: "Note",
      render: (row: any) => <div className="max-w-52">
        <p className="whitespace-pre-wrap break-words">{row.note || 'N/A'}</p>
      </div>
    }
  ];

  return (
    <div className="px-3">
      <div className="pt-3 border-b border-b-gray-200 flex space-x-6">
        <Link
          href="/user/undispatched-report"
          className={`relative pb-3 px-1 transition-colors duration-200 text-sm font-medium ${pathname === "/user/undispatched-report"
            ? "text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Pending Reports
        </Link>
        <Link
          href="/user/dispatched-report"
          className={`relative pb-3 px-1 transition-colors duration-200 text-sm font-medium ${pathname === "/user/dispatched-report"
            ? "text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Dispatched Reports
        </Link>
      </div>
      {/* Table component */}
      <Table
        title="Dispatched Report"
        columns={columns}
        data={dispatchedReports}
        caption={
          <div>
            <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="hidden print:block text-black text-xl font-bold underline">
              Dispatched Hardcopy of Reports
            </h2>
          </div>
        }
        uniqueKey="_id"
        customTdClass="py-0.5 print:py-0 leading-tight"
        responsive
        searchServer
        searchPlaceholder="By order id & contact no..."
        tableHeightClass="2xl:h-[calc(100vh-210px)] h-[calc(100vh-205px)]"
        customThClass="whitespace-nowrap bg-gray-200"
        sort
        print
        onDelete={['super_admin', 'admin'].includes(user?.role) ? handleDelete : undefined}
        action={['super_admin', 'admin'].includes(user?.role) ? true : false}
        tableStriped
        tableHover
        pagination
        customTfClass="text-right whitespace-nowrap"
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
        filterColumns
      />


      {isPrinting && (
        <div style={{ display: "none" }}>
          <div ref={printRef} >
            <div className="w-[140mm] mx-auto">
              <Invoice data={moneyReceiptData} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
