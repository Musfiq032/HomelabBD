"use client";

import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import Table from "@/components/ui/table/Table";
import { printComponent } from "@/helpers/printUtility";
import React, { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import Invoice from "@/components/invoice";
import { GroupByHelper } from "@/helpers/groupByHelper";

const pageStyle = `
  @page {
    size: A5 portrait;
    margin: 0;
  }` ;

export default function HospitalBillTable({
  hospitalBills,
  totalPages,
  limit,
  page,
  startDate,
  endDate,
}: {
  hospitalBills: any[];
  totalPages: number;
  limit: number;
  page: any;
  startDate: any;
  endDate: any;
}) {
  // money receipt print
  const [isPrinting, setIsPrinting] = useState(false);
  const printRef = useRef(null);
  const [moneyReceiptData, setMoneyReceiptData] = useState();
  const [hospital, setHospital] = useState<any>("All");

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

  const dataGroupByReceivedFrom = GroupByHelper.groupBy(
    hospitalBills,
    ({ hospital }: { hospital: any }) => hospital?.name
  );

  const filteredData = hospitalBills
    .filter(
      (item: any) =>
        hospital === "All" || item?.hospital?.name === hospital
    );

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
      label: "Paid At",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <span className="inline-block text-nowrap">{format(row?.createdAt, "dd/MM/yyyy p")} </span>
        );
      },
    },
    {
      key: "orderItems",
      label: "Service",
      render: (row: any) => (
        <ul className='pl-4 list-disc max-w-52 truncate'>
          {
            row?.orderItems?.map((item: any) => <li key={item?.service} className='leading-none whitespace-nowrap print:whitespace-normal'>{item?.service}</li>)
          }
        </ul>
      ),
    },
    {
      key: "subtotal",
      label: "Subtotal",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.order?.subtotal.toFixed(2)}
        </div>
      ),
    },
    {
      key: "discountAmount",
      label: "Disount",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.order?.discountAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "collectionCharge",
      label: "C/C",
      customClass: "text-right w-24 ",
      render: (row: any) => (
        <div className="text-right ">
          {row?.order?.collectionCharge?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "materialCost",
      label: "M/C",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.order?.materialCost?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "total",
      label: "Total",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.order?.total?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "refundAmount",
      label: "Refund",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.order?.refundAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "receivedAmount",
      label: "Received",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.order?.receivedAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "due",
      label: "Due",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.order?.due?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right text-[#000186]">
          {row?.amount?.toFixed(2)}
        </div>
      ),
    },
  ];

  const formatedStartDate = format(new Date(startDate), "dd-MMM-yyyy p");
  const formatedEndDate = format(new Date(endDate), "dd-MMM-yyyy p");

  return (
    <div>
      <div className="flex xl:flex-row flex-col 2xl:gap-4 gap-3">
        <div className="xl:w-60 w-full">
          <div className="sticky 2xl:top-[65px] top-[60px] p-4 card max-h-[85vh] overflow-auto">

            {/* filter by hospital */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Hospital
            </h3>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${hospital === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => setHospital("All")}
            >
              All
            </button>
            {Object.entries(dataGroupByReceivedFrom).map(([key, value]) => (
              <button
                className={`py-0.5 px-2 text-sm border block w-full truncate text-left whitespace-nowrap cursor-pointer capitalize ${hospital === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => setHospital(key)}
              >
                {key}
              </button>
            ))}
          </div>
        </div>
        <div className="px-4 pb-6 w-full card">
          {/* Table component */}
          <Table
            columns={columns}
            data={filteredData}
            caption={
              <div>
                <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
                  {process.env.NEXT_PUBLIC_APP_NAME}
                </h1>
                <div className="hidden print:flex items-baseline justify-center gap-1">
                  <h2 className="text-black text-xl font-bold">
                    Paid Hospital Bills
                  </h2>
                  <p className="text-sm font-medium text-red-500">
                    {" "}
                    (Sheet {page}/{Math.ceil(totalPages / limit)})
                  </p>
                </div>
                <p className="text-black font-medium">
                  Hospital: {hospital}
                </p>
                <p className="text-black">
                  Date From {formatedStartDate} To {formatedEndDate}
                </p>
              </div>
            }
            title={
              <div className="flex items-baseline justify-center gap-1">
                <h2 className="text-black text-xl font-bold">
                  Paid Hospital Bills
                </h2>
                <p className="text-sm font-medium text-red-500">
                  {" "}
                  (Sheet {page}/{Math.ceil(totalPages / limit)})
                </p>
              </div>
            }
            uniqueKey="_id"
            customTdClass="py-0.5 print:py-0 leading-tight"
            responsive
            searchServer
            searchPlaceholder="Search by order id"
            tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-160px)]"
            customThClass="whitespace-nowrap bg-gray-200"
            sort
            print
            tableHover
            pagination
            sumFields={["amount"]}
            customTfClass="text-right whitespace-nowrap"
            totalPages={totalPages}
            limit={limit}
            backBtn={true}
            filterColumns
          />
        </div>
      </div>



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
