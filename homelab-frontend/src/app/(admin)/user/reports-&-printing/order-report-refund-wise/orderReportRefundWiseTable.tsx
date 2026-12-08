"use client";

import React, { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import Table from "@/components/ui/table/Table";
import { GroupByHelper } from "@/helpers/groupByHelper";
import { printComponent } from "@/helpers/printUtility";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import Invoice from "@/components/invoice";

const pageStyle = `
@page{
    size: portrait;
    margin: 0px;  
}
`;

export default function OrderReportRefundWiseTable({
  refunds,
  startDate,
  endDate,
}: {
  refunds: any[];
  startDate: any;
  endDate: any;
}) {
  const [createdBy, setCreatedBy] = useState<any>("All");

  // money receipt print
  const [isPrinting, setIsPrinting] = useState(false);
  const printRef = useRef(null);
  const [moneyReceiptData, setMoneyReceiptData] = useState();

  const handlePrint = async (
    printRef: React.RefObject<any>,
    pageStyle?: string
  ) => {
    setIsPrinting(true);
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

  // filter start
  const dataGroupByReceivedBy = GroupByHelper.groupBy(
    refunds,
    ({ createdBy }: { createdBy: any }) => createdBy[0]?.name
  );

  const filteredData = refunds
    .filter(
      (item: any) =>
        createdBy === "All" || item?.createdBy[0]?.name === createdBy
    );
  // filter end

  const handleClick = async (ORDERID: any) => {
    const { data } = await getSingleOrderClient(ORDERID);
    if (data) {
      setMoneyReceiptData(data);
      await handlePrint(printRef, pageStyle);
    }
  };

  const columns = [
    {
      key: "ORDERID",
      label: "ORDERID",
      render: (row: any) => {
        return (
          <button
            className="underline text-[#000186] print:no-underline"
            onClick={async () => await handleClick(row.ORDERID)}
          >
            {row.ORDERID}
          </button>
        );
      },
    },
    {
      key: "patientInfo",
      label: "Patient Info",
      customClass: "max-w-52",
      render: (row: any) => {
        const name = row?.order[0]?.patient?.name || 'Walk-in-patient';
        const age = row?.order[0]?.patient?.age;
        const gender = row?.order[0]?.patient?.gender?.charAt(0)?.toUpperCase();

        const ageString =
          age
            ? `${age?.year > 0 ? `${age.year}Y ` : ''}${age?.month > 0 ? `${age.month}M ` : ''}${age?.day > 0 ? `${age.day}D` : ''}`
            : '';

        return (
          <div className="leading-tight flex items-center gap-1">
            <p className="font-medium truncate">{name}</p>
            <p className="text-sm text-gray-600 whitespace-nowrap">
              ({ageString} {gender && `| ${gender}`})
            </p>
          </div>
        );
      },
    },
    {
      key: "createdAt",
      label: "Entry On",
      customClass: "pl-8",
      render: (row: any) => {
        return (
          <span className="whitespace-nowrap text-center">
            {format(new Date(row?.createdAt), "dd/MM/yyyy p")}
          </span>
        );
      },
    },
    {
      key: "order?.total",
      label: "Bill",
      customClass: "text-right",
      render: (row: any) => {
        return (
          <span className="block text-right">
            {row?.order[0]?.total.toFixed()}
          </span>
        );
      },
    },
    {
      key: "order?.receivedAmount",
      label: "Received",
      customClass: "text-right",
      render: (row: any) => {
        return (
          <span className="block text-right">
            {row?.order[0]?.receivedAmount.toFixed()}
          </span>
        );
      },
    },
    {
      key: "amount",
      label: "Refund",
      customClass: "text-right",
      render: (row: any) => {
        return (
          <span className="font-semibold text-right block">
            {row?.amount.toFixed()}
          </span>
        );
      },
    },
    {
      key: "refundMethod",
      label: "By",
      render: (row: any) => {
        return <span className="capitalize">{row.refundMethod}</span>;
      },
    },
  ];

  const formatedStartDate = format(new Date(startDate), "dd-MMM-yyyy p");
  const formatedEndDate = format(new Date(endDate), "dd-MMM-yyyy p");

  return (
    <div>
      <div className="flex xl:flex-row flex-col 2xl:gap-4 gap-3">
        <div className="xl:w-96 w-full">
          <div className="sticky 2xl:top-[65px] top-[60px] p-4 card max-h-[85vh] overflow-auto">
            <div className="flex justify-between items-center border-b border-gray-500 mb-2 pb-1">
              <h3 className="font-bold text-textPrimary">Refund By:</h3>
            </div>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${createdBy === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => setCreatedBy("All")}
            >
              All
            </button>
            {Object.entries(dataGroupByReceivedBy).map(([key, value]) => (
              <button
                className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer capitalize ${createdBy === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => setCreatedBy(key)}
              >
                {key}
              </button>
            ))}
          </div>
        </div>
        <div className="px-4 pb-6 w-full card">
          {/* Table component */}
          <Table
            title="Refund wise order"
            caption={
              <div>
                <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
                  {process.env.NEXT_PUBLIC_APP_NAME}
                </h1>
                <h2 className="hidden print:block text-black text-xl font-bold underline">
                  Refund wise order
                </h2>
                <p className="text-black">
                  Date From {formatedStartDate} To {formatedEndDate}
                </p>
                <h3 className="test-base font-bold text-black mb-2 print:mb-0 pt-2 px-2 print:border-gray-600 border-b-4 border-double capitalize flex justify-between">
                  <span>{`Refund By: ${createdBy}`}</span>
                </h3>
              </div>
            }
            columns={columns}
            data={filteredData}
            uniqueKey="_id"
            customTdClass="print:py-0"
            customTfClass="text-right whitespace-nowrap print:font-medium"
            responsive
            search
            sort
            print
            pageStyle={pageStyle}
            sumFields={["amount"]}
            backBtn
            tableHeightClass="2xl:h-[calc(100vh-185px)] h-[calc(100vh-160px)]"
          />
        </div>
      </div>
      {isPrinting && (
        <div style={{ display: "none" }}>
          <div ref={printRef} className="w-[140mm] h-[200mm] mx-auto">
            <div>
              <Invoice data={moneyReceiptData} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
