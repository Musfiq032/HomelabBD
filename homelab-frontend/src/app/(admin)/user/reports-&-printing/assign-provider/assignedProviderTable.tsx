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

export default function AssignedProviderTable({
  assignedProviders,
  totalPages,
  limit,
  page,
  startDate,
  endDate,
}: {
  assignedProviders: any[];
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
  const [provider, setProvider] = useState<any>("All");
  const [status, setStatus] = useState<any>("All");
  const [paymentStatus, setPaymentStatus] = useState<any>("All");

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

  const dataGroupByProvider = GroupByHelper.groupBy(
    assignedProviders,
    ({ provider }: { provider: any }) => provider.name
  );

  const dataGroupByHospital = GroupByHelper.groupBy(
    assignedProviders,
    ({ order }: { order: any }) => order?.hospital?.name
  );

  const dataGroupByStatus = GroupByHelper.groupBy(
    assignedProviders,
    ({ status }: { status: any }) => status
  );

  const dataGroupByPaymentStatus = GroupByHelper.groupBy(
    assignedProviders,
    ({ paymentStatus }: { paymentStatus: any }) => paymentStatus
  );

  const filteredData = assignedProviders
    .filter(
      (item: any) =>
        hospital === "All" || item?.order?.hospital?.name === hospital
    ).filter(
      (item: any) =>
        provider === "All" || item?.provider?.name === provider
    ).filter(
      (item: any) =>
        status === "All" || item?.status === status
    ).filter(
      (item: any) =>
        paymentStatus === "All" || item?.paymentStatus === paymentStatus
    );

  const columns = [
    {
      key: "ORDERID",
      label: "ORDERID",
      render: (row: any) => <button
        className="underline text-[#000186] print:no-underline cursor-pointer"
        onClick={() => handlePrintInvoice(row.ORDERID)}
      >
        {row.ORDERID}
      </button>
    },
    {
      key: "scheduledDate",
      label: "Scheduled Date",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <div className='flex gap-1'>
            <span className="inline-block text-nowrap">{format(row?.scheduledDate, "dd/MM/yyyy")} </span>
            <span className="inline-block text-nowrap">({row?.timeSlot}) </span>
          </div>
        );
      },
    },
    {
      key: "provider.name",
      label: "Provider",
    },
    {
      key: "order.hospital",
      label: "Hospital",
      render: (row: any) => (<p>{row?.order?.hospital?.name}</p>)
    },
       {
      key: "order.collectionCharge",
      label: "C/C",
      customClass: "text-right w-24 ",
      render: (row: any) => (
        <div className="text-right font-medium ">
          {row?.order?.collectionCharge?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "order.materialCost",
      label: "M/C",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right font-medium">
          {row?.order?.materialCost?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "status",
      label: "Collection Status",
      customClassName: "text-center",
      render: (row: any) => {
        const status = row?.status?.toLowerCase();

        const statusColors: Record<string, { bg: string; text: string }> = {
          pending: { bg: 'bg-yellow-200', text: 'text-yellow-800' },
          confirmed: { bg: 'bg-blue-200', text: 'text-blue-800' },
          completed: { bg: 'bg-green-200', text: 'text-green-800' },
          canceled: { bg: 'bg-red-200', text: 'text-red-800' },
          'in-progress': { bg: 'bg-cyan-200', text: 'text-cyan-800' },
        };

        const { bg, text } = statusColors[status] || {
          bg: 'bg-gray-200',
          text: 'text-gray-800',
        };

        return (
          <div className="space-y-1">
            <p className={`${bg} ${text} font-medium rounded-full text-center w-24 px-2 py-[2px] capitalize`}>
              {status}
            </p>
          </div>
        );
      },
    },
    {
      key: "paymentStatus",
      label: "Payment Status",
      customClassName: "text-center",
      render: (row: any) => {
        const status = row?.paymentStatus?.toLowerCase();

        const statusColors: Record<string, { bg: string; text: string }> = {
          unpaid: { bg: 'bg-yellow-200', text: 'text-yellow-800' },
          paid: { bg: 'bg-green-200', text: 'text-green-800' },
        };

        const { bg, text } = statusColors[status] || {
          bg: 'bg-gray-200',
          text: 'text-gray-800',
        };

        return (
          <div className="space-y-1">
            <p className={`${bg} ${text} font-medium rounded-full text-center w-24 px-2 py-[2px] capitalize`}>
              {status}
            </p>
          </div>
        );
      },
    },
  ];

  const formatedStartDate = format(new Date(startDate), "dd-MMM-yyyy p");
  const formatedEndDate = format(new Date(endDate), "dd-MMM-yyyy p");

  return (
    <div>
      <div className="flex xl:flex-row flex-col 2xl:gap-4 gap-3">
        <div className="xl:w-60 w-full">
          <div className="sticky 2xl:top-[65px] top-[60px] p-4 card max-h-[85vh] overflow-auto">

            {/* filter by payment status */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Payment Status
            </h3>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${paymentStatus === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => setPaymentStatus("All")}
            >
              All
            </button>
            {Object.entries(dataGroupByPaymentStatus).map(([key, value]) => (
              <button
                className={`py-0.5 px-2 text-sm border block w-full truncate text-left whitespace-nowrap cursor-pointer capitalize ${paymentStatus === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => setPaymentStatus(key)}
              >
                {key}
              </button>
            ))}

            {/* filter by collection status */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Collection Status
            </h3>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${status === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => setStatus("All")}
            >
              All
            </button>
            {Object.entries(dataGroupByStatus).map(([key, value]) => (
              <button
                className={`py-0.5 px-2 text-sm border block w-full truncate text-left whitespace-nowrap cursor-pointer capitalize ${status === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => setStatus(key)}
              >
                {key}
              </button>
            ))}

            {/* filter by provider */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Provider
            </h3>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${provider === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => setProvider("All")}
            >
              All
            </button>
            {Object.entries(dataGroupByProvider).map(([key, value]) => (
              <button
                className={`py-0.5 px-2 text-sm border block w-full truncate text-left whitespace-nowrap cursor-pointer capitalize ${provider === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => setProvider(key)}
              >
                {key}
              </button>
            ))}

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
            {Object.entries(dataGroupByHospital).map(([key, value]) => (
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
            title={
              <div className="flex items-baseline justify-center gap-1">
                <h2 className="text-black text-xl font-bold">
                  Assigned Providers
                </h2>
                <p className="text-sm font-medium text-red-500">
                  {" "}
                  (Sheet {page}/{Math.ceil(totalPages / limit)})
                </p>
              </div>
            }
            caption={
              <div>
                <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
                  {process.env.NEXT_PUBLIC_APP_NAME}
                </h1>
                <div className="hidden print:flex items-baseline justify-center gap-1">
                  <h2 className="text-black text-xl font-bold">
                    Assigned Providers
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
                <h3 className="test-base font-bold text-black mb-2 print:mb-0 pt-2 px-2 print:border-gray-600 border-b-4 border-double capitalize flex justify-between">
                  <span>{`Provider: ${provider} provider`}</span>
                  <span>{`Collection Status: ${status}`}</span>
                  <span>{`Payment Status: ${paymentStatus}`}</span>
                </h3>
              </div>
            }
            uniqueKey="_id"
            customTdClass="py-0.5 print:py-0 leading-tight"
            responsive
            search
            tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-160px)]"
            customThClass="whitespace-nowrap"
            sort
            print
            tableHover
            pagination
            customTfClass="text-right whitespace-nowrap"
            totalPages={totalPages}
            sumFields={["order.collectionCharge", "order.materialCost"]}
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
