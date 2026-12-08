"use client";

import React, { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import Table from "@/components/ui/table/Table";
import { GroupByHelper } from "@/helpers/groupByHelper";
import { sumArrayField } from "@/helpers/sumArrayField";
import Button from "@/components/ui/button/Button";
import { PrinterIcon } from "@heroicons/react/24/outline";
import numberToWords from "@/lib/numberToWords";
import { printComponent } from "@/helpers/printUtility";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import Invoice from "@/components/invoice";

const pageStyle = `
@page{
    margin: 0px;  
}
`;

export default function PrderReportPaymentWiseTable({
  payments,
  startDate,
  endDate,
  totalPages,
  limit,
  page,
}: {
  payments: any[];
  startDate: any;
  endDate: any;
  totalPages: number;
  limit: number;
  page: any;
}) {
  const [data, setData] = useState<any[]>(payments);
  const [heading, setHeading] = useState<any>("All");
  const [createdBy, setCreatedBy] = useState<any>("All");

  useEffect(() => {
    // Set the new recieved data
    setData(payments);
  }, [payments]);

  // money receipt print
  const [isPrinting, setIsPrinting] = useState(false);
  const printRef = useRef(null);
  const [moneyReceiptData, setMoneyReceiptData] = useState();

  // print summary
  const summaryComponentRef = useRef(null);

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

  // print summary
  const handleSummaryPrint = async () =>
    summaryComponentRef.current
      ? await printComponent(summaryComponentRef.current, pageStyle)
      : "";

  // filter start
  const dataGroupByPaymentType = GroupByHelper.groupBy(
    payments,
    ({ paymentType }: { paymentType: any }) => paymentType
  );
  const dataGroupByReceivedBy = GroupByHelper.groupBy(
    payments,
    ({ createdBy }: { createdBy: any }) => createdBy[0]?.name
  );

  const filteredData = data
    .filter(
      (item: any) =>
        createdBy === "All" || item?.createdBy[0]?.name === createdBy
    );
  // filter end

  // filter for summary calculation
  const filteredDataGroupByPaymentType = GroupByHelper.groupBy(
    filteredData,
    ({ paymentType }: { paymentType: any }) => paymentType
  );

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
      key: "paymentType",
      label: "P. Type",
      render: (row: any) => {
        return (
          <span className="capitalize font-semibold">
            {row.paymentType}
          </span>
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
      label: "Payment On",
      customClass: "pl-8",
      render: (row: any) => {
        return (
          <span className="whitespace-nowrap">
            {format(new Date(row?.createdAt), "dd/MM/yyyy p")}
          </span>
        );
      },
    },
    {
      key: "order?.subtotal",
      label: "Bill",
      customClass: "text-right",
      render: (row: any) => {
        return (
          <span className="block text-right">
            {row?.order[0]?.subtotal.toFixed()}
          </span>
        );
      },
    },
    {
      key: "discountAmount",
      label: "Discount",
      customClass: "text-right",
      render: (row: any) => {
        return (
          <span className="text-right block">
            {row.order[0]?.discountAmount.toFixed()}
          </span>
        );
      },
    },
    {
      key: "collectionCharge",
      label: "C/C",
      customClass: "text-right",
      render: (row: any) => {
        return (
          <span className="text-right block">
            {row.order[0]?.collectionCharge.toFixed()}
          </span>
        );
      },
    },
    {
      key: "materialCost",
      label: "M/C",
      customClass: "text-right",
      render: (row: any) => {
        return (
          <span className="text-right block">
            {row.order[0]?.materialCost.toFixed()}
          </span>
        );
      },
    },
    {
      key: "order?.total",
      label: "Net",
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
      key: "amount",
      label: "Receive",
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
      key: "paymentMethod",
      label: "By",
      render: (row: any) => {
        return <span className="capitalize">{row.paymentMethod}</span>;
      },
    },
  ];

  const formatedStartDate = format(new Date(startDate), "dd-MMM-yyyy p");
  const formatedEndDate = format(new Date(endDate), "dd-MMM-yyyy p");

  // Payment summmary
  let totalNewPatient: number = 0;
  let totalOldPatient: number = 0;
  let totalNewPayment: number = 0;
  let totalDuePayment: number = 0;

  // new payment summmary calculation
  if (filteredDataGroupByPaymentType?.new) {
    const newPayments = filteredDataGroupByPaymentType?.new;

    totalNewPayment = sumArrayField(newPayments, "amount");
    totalNewPatient = newPayments.length;
  }

  // due Payment summmary calculation
  if (filteredDataGroupByPaymentType?.due) {
    const duePayments = filteredDataGroupByPaymentType?.due;
    totalDuePayment = sumArrayField(duePayments, "amount");
    totalOldPatient = duePayments.length;
  }

  const totalPaymentSummmary =
    totalDuePayment +
    totalNewPayment

  return (
    <div>
      <div className="flex xl:flex-row flex-col 2xl:gap-4 gap-3">
        <div className="xl:w-80 w-full">
          <div className="sticky 2xl:top-[65px] top-[60px] p-4 card max-h-[85vh] overflow-auto">
            <div className="flex justify-between items-center border-b border-gray-500 mb-2 pb-1">
              <h3 className="font-bold text-textPrimary">Received By:</h3>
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
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Payment Type:
            </h3>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${heading === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setData(payments), setHeading("All");
              }}
            >
              All
            </button>
            {Object.entries(dataGroupByPaymentType).map(([key, value]) => (
              <button
                className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer capitalize ${heading === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => {
                  setData(value), setHeading(key);
                }}
              >
                {key}
              </button>
            ))}
          </div>
        </div>
        <div className="px-4 pb-6 w-full card overflow-auto">
          {/* Table component */}
          <Table
            title={
              <div className="flex items-center gap-1">
                <h2>Payment wise order</h2>
                <p className="text-sm font-medium text-red-500">
                  {" "}
                  (Payment sheet {page}/{Math.ceil(totalPages / limit)})
                </p>
              </div>
            }
            caption={
              <div>
                <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
                  {process.env.NEXT_PUBLIC_APP_NAME}
                </h1>
                <div className="hidden print:flex items-baseline justify-center gap-1">
                  <h2 className="text-black text-lg font-bold underline">
                    Payment wise order
                  </h2>
                  <p className="text-sm font-medium text-red-500">
                    {" "}
                    (Payment sheet {page}/{Math.ceil(totalPages / limit)})
                  </p>
                </div>
                <p className="text-black">
                  Date From {formatedStartDate} To {formatedEndDate}
                </p>
                <h3 className="test-base font-bold text-black mb-2 print:mb-0 pt-2 px-2 print:border-gray-600 border-b-4 border-double capitalize flex justify-between">
                  <span>{`Received By: ${createdBy}`}</span>
                  <span>{`${heading} Payments`}</span>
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
            filterColumns
            backBtn
            tableHover
            tableHeightClass="2xl:max-h-[calc(100vh-185px)] max-h-[calc(100vh-160px)]"
            pagination
            totalPages={totalPages}
            limit={limit}
          />

          <div className="border-gray-200 border rounded mt-4">
            <div className="flex items-center justify-between mb-4 border-b border-gray-200 2xl:p-4 p-3">
              <div className="flex items-baseline justify-center gap-1">
                <h2 className="text-black text-xl font-bold">
                  Order Payment Summary
                </h2>
                <p className="text-sm font-medium text-red-500">
                  {" "}
                  (Payment sheet {page}/{Math.ceil(totalPages / limit)})
                </p>
              </div>
              <div>
                <Button
                  variant="primary-light"
                  className="py-1.5 px-2 border-transparent"
                  onClick={handleSummaryPrint}
                >
                  <PrinterIcon className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <div ref={summaryComponentRef}>
              <div className="print:p-10 max-w-7xl mx-auto">
                <div className="pt-3 text-center">
                  <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
                    {process.env.NEXT_PUBLIC_APP_NAME}
                  </h1>
                  <div className="hidden print:flex items-baseline justify-center gap-1">
                    <h2 className="text-black text-base font-bold">
                      Order Payment Summary
                    </h2>
                    <p className="text-sm font-medium text-red-500">
                      {" "}
                      (Payment sheet {page}/{Math.ceil(totalPages / limit)})
                    </p>
                  </div>
                  {/* <h2 className="hidden print:block text-black text-xl font-bold underline">Payment summary</h2> */}
                  <p className="text-black">
                    Date From {formatedStartDate} To {formatedEndDate}
                  </p>
                  <h3 className="test-base font-bold text-black mb-2 print:mb-0 pt-2 pb-1 px-2 bg-gray-100 print:border-gray-600 border-b-4 border-double capitalize flex justify-between gap-5">
                    <span>{`Received By: ${createdBy}`}</span>
                    <span>{`Payment Type: ${heading}`}</span>
                    <span>{`Total Patient: ${totalNewPatient + totalOldPatient
                      } (New: ${totalNewPatient}, Old: ${totalOldPatient})`}</span>
                  </h3>
                </div>
                <div className="w-full overflow-auto px-5">
                  <table className="w-full table-auto whitespace-nowrap">
                    <tbody>
                      <tr>
                        <td className="border-b">
                          Diagnostic Service Charge Received (NEW Payments)
                        </td>
                        <td className="text-right font-medium border-b">
                          {totalNewPayment?.toFixed(2)}
                        </td>
                      </tr>
                      <tr>
                        <td className="border-b">
                          Diagnostic Service Charge Received (Due
                          Collection)
                        </td>
                        <td className="text-right font-medium border-b">
                          {totalDuePayment?.toFixed(2)}
                        </td>
                      </tr>
                      <tr className="border-t border-black">
                        <th className="pt-2">
                          Total Received:{" "}
                          <span className="capitalize pl-5">
                            (
                            {numberToWords(
                              parseInt(totalPaymentSummmary.toFixed())
                            )}
                            )
                          </span>{" "}
                        </th>
                        <th className="text-right pt-2">
                          <span>{totalPaymentSummmary.toFixed(2)}/-</span>
                        </th>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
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
