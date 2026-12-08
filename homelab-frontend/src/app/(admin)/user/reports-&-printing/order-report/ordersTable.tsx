"use client";

import React, { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import Table from "@/components/ui/table/Table";
import { printComponent } from "@/helpers/printUtility";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import Invoice from "@/components/invoice";
import { GroupByHelper } from "@/helpers/groupByHelper";

const pageStyle = `
@page{
    margin: 30px;  
}
`;

export default function OrdersTable({
  orders,
  startDate,
  endDate,
  totalPages,
  limit,
  page,
}: {
  orders: any[];
  startDate: any;
  endDate: any;
  totalPages: number;
  limit: number;
  page: any;
}) {
  const [heading, setHeading] = useState<any>("All");
  const [discountHeading, setDiscountHeading] = useState<any>("All");
  const [orderType, setOrderType] = useState<any>("All");
  const [paymentType, setPaymentType] = useState<any>("All");
  const [discountType, setDiscountType] = useState<any>("All");
  const [hospital, setHospital] = useState<any>("All");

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

  const handleClick = async (ORDERID: any) => {
    const { data } = await getSingleOrderClient(ORDERID);
    if (data) {
      setMoneyReceiptData(data);
      await handlePrint(printRef, pageStyle);
    }
  };

  const dataGroupByReceivedFrom = GroupByHelper.groupBy(
    orders,
    ({ hospital }: { hospital: any }) => hospital?.name
  );

  const filteredData = orders
    .filter(
      (item: any) =>
        orderType === "All" ||
        (orderType === "regular" && item?.type === "regular") ||
        (orderType === "package" && item?.type === "package")
    )
    .filter(
      (item: any) =>
        paymentType === "All" ||
        (paymentType === "due" && item?.due > 0) ||
        (paymentType === "paid" && item?.due <= 0) && item?.paymentStatus !== "canceled" ||
        (paymentType === "canceled" && item?.paymentStatus === "canceled")
    )
    .filter(
      (item: any) =>
        discountType === "All" ||
        (discountType === "no-discount" && item?.discountAmount === 0) ||
        (discountType === "discount" && item?.discountAmount > 0)
    )
    .filter(
      (item: any) =>
        hospital === "All" || item?.hospital?.name === hospital
    );
  // filter end

  const columns = [
    {
      key: "ORDERID",
      label: "ORDERID",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <div className='flex flex-col items-start gap-0.5 leading-none'>
            <button
              className="underline text-[#000186] print:no-underline cursor-pointer"
              onClick={() => handleClick(row.ORDERID)}
            >
              {row.ORDERID}
            </button>
            <span className="inline-block text-nowrap">{format(row?.createdAt, "dd/MM/yyyy p")} </span>
          </div>
        );
      },
    },
    {
      key: "patientInfo",
      label: "Patient Info",
      customClass: "2xl:max-w-52 max-w-36",
      render: (row: any) => {
        const name = row?.patient?.name || 'Walk-in-patient';
        const age = row?.patient?.age;
        const gender = row?.patient?.gender?.charAt(0)?.toUpperCase();

        const ageString =
          age
            ? `${age?.year > 0 ? `${age.year}Y ` : ''}${age?.month > 0 ? `${age.month}M ` : ''}${age?.day > 0 ? `${age.day}D` : ''}`
            : '';

        return (
          <div className="leading-none truncate 2xl:max-w-52 max-w-28">
            <p className="font-medium truncate">{name}</p>
            <p className="text-sm text-gray-600 truncate">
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
        <ul className='2xl:max-w-52 max-w-36'>
          {
            row?.orderItems?.map((item: any) => <li key={item?.service} className='leading-none print:whitespace-normal not-print:truncate'>• {item?.service}</li>)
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
          {row?.subtotal.toFixed(2)}
        </div>
      ),
    },
    {
      key: "discountAmount",
      label: "Disount",
      customClass: "text-right",
      render: (row: any) => (
        <div className="justify-end flex gap-0.5 text-nowrap">
          {row?.discountAmount?.toFixed(2)} ({row?.discountPercent?.toFixed(0)}%)
        </div>
      ),
    },
    {
      key: "collectionCharge",
      label: "C/C",
      customClass: "text-right w-24 ",
      render: (row: any) => (
        <div className="text-right ">
          {row?.collectionCharge?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "materialCost",
      label: "M/C",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.materialCost?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "total",
      label: "Total",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.total?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "refundAmount",
      label: "Refund",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.refundAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "receivedAmount",
      label: "Received",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.receivedAmount?.toFixed(2)}
        </div>
      ),
    },
    {
      key: "due",
      label: "Due",
      customClass: "text-right w-24",
      render: (row: any) => (
        <div className="text-right">
          {row?.due?.toFixed(2)}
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

            {/* Filter by Order type */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Order Type
            </h3>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${orderType === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setOrderType("All");
              }}
            >
              All
            </button>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${orderType === "regular"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setOrderType("regular");
              }}
            >
              Regular
            </button>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${orderType === "package"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setOrderType("package");
              }}
            >
              Package
            </button>

            {/* Filter by payment type */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Payment Type
            </h3>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${paymentType === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setPaymentType("All"), setHeading("All");
              }}
            >
              All
            </button>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${paymentType === "paid"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setPaymentType("paid"), setHeading("Paid");
              }}
            >
              Paid
            </button>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${paymentType === "due"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setPaymentType("due"), setHeading("Due");
              }}
            >
              Due
            </button>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${paymentType === "canceled"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setPaymentType("canceled"), setHeading("Canceled");
              }}
            >
              Canceled
            </button>

            {/* Filter by Discount type */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Discount Type
            </h3>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${discountType === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setDiscountType("All"), setDiscountHeading("All");
              }}
            >
              All
            </button>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${discountType === "no-discount"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setDiscountType("no-discount"),
                  setDiscountHeading("No Discount");
              }}
            >
              No Discount
            </button>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${discountType === "discount"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setDiscountType("discount"), setDiscountHeading("Discount");
              }}
            >
              Discount
            </button>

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
            title={
              <div className="flex items-baseline justify-center gap-1">
                <h2 className="text-black text-xl font-bold">
                  Orders Report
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
                    Orders Report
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
                  <span>{`Payment: ${heading} Payments`}</span>
                  <span>{`Discount type: ${discountHeading}`}</span>
                  <span>{`Order Type: ${orderType}`}</span>
                </h3>
              </div>
            }
            columns={columns}
            data={filteredData}
            uniqueKey="_id"
            customTrClass={(row: any) =>
              row?.paymentStatus === "canceled" && "bg-red-200 text-red-500"
            }
            customTdClass="py-0 print:py-0 print:font-arial"

            customTfClass="text-right whitespace-nowrap print:font-medium"
            responsive
            search
            sort
            print
            filterColumns
            pageStyle={pageStyle}
            sumFields={[
              "subtotal",
              "discountAmount",
              "refundAmount",
              "total",
              "receivedAmount",
              "collectionCharge",
              "materialCost",
              "due",
            ]}

            backBtn
            tableHeightClass="2xl:h-[calc(100vh-185px)] h-[calc(100vh-160px)]"
            pagination
            totalPages={totalPages}
            limit={limit}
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
