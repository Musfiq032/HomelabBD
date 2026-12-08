"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import "core-js";
import Table from "@/components/ui/table/Table";
import { GroupByHelper } from "@/helpers/groupByHelper";

const pageStyle = `
@page{
    size: potrait;
    margin: 30px;  
}
`;

export default function SalaryPaymenWiseTable({
  salaries,
  startDate,
  endDate,
  totalPages,
  limit,
  page,
}: {
  salaries: any[];
  startDate: any;
  endDate: any;
  totalPages: number;
  limit: number;
  page: any;
}) {
  const [paymentType, setPaymentType] = useState<any>("All");
  const [createdBy, setCreatedBy] = useState<any>("All");

  const dataGroupByPaymentBy = GroupByHelper.groupBy(
    salaries,
    ({ createdBy }: { createdBy: any }) => createdBy[0]?.name
  );

  const dataGroupByPaymentType = GroupByHelper.groupBy(
    salaries,
    ({ paymentType }: { paymentType: any }) => paymentType
  );

  const filteredData = salaries.filter(
    (item: any) =>
      createdBy === "All" || item?.createdBy[0]?.name === createdBy
  ).filter(
    (item: any) =>
      paymentType === "All" ||
      paymentType === item?.paymentType
  )
  // filter end

  const columns = [
    {
      key: "salary.employee.name",
      label: "Employee",
      render: (row: any) => (
        <div className="leading-tight">
          <span className="font-medium text-[13px]">
            {row?.salary?.employee?.name} (ID: {row?.salary?.employee?.employeeId}){" "}
          </span>
          <span className="text-gray-700 block">
            {row?.salary?.employee?.designation}
          </span>
        </div>
      ),
    },
    {
      key: "paymentType",
      label: "",
      render: (row: any) => {
        return (
          <span className="capitalize font-semibold">
            {row?.paymentType}
          </span>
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
      key: "amount",
      label: "Amount",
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

  return (
    <div>
      <div className="flex gap-4">
        <div className="w-80">
          <div className="sticky 2xl:top-[70px] top-[60px] p-4 card max-h-[85vh] overflow-auto">
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Paid By:
            </h3>
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${createdBy === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => setCreatedBy("All")}
            >
              All
            </button>
            {Object.entries(dataGroupByPaymentBy).map(([key, value]) => (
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
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${paymentType === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setPaymentType("All");
              }}
            >
              All
            </button>
            {Object.entries(dataGroupByPaymentType).map(([key, value]) => (
              <button
                className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer capitalize ${paymentType === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => {
                  setPaymentType(key);
                }}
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
                  Salary (Payment Wise)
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
                    Salary (Payment Wise)
                  </h2>
                  <p className="text-sm font-medium text-red-500">
                    {" "}
                    (Sheet {page}/{Math.ceil(totalPages / limit)})
                  </p>
                </div>
                <p className="text-black">
                  Date From {formatedStartDate} To {formatedEndDate}
                </p>
                <h3 className="test-base font-bold text-black mb-2 print:mb-0 pt-2 px-2 print:border-gray-600 border-b-4 border-double capitalize flex justify-between">
                  <span>{`Paid By: ${createdBy}`}</span>
                  <span>{`Payment Type: ${paymentType}`}</span>
                </h3>
              </div>
            }
            columns={columns}
            data={filteredData}
            uniqueKey="_id"
            customTrClass={(row: any) =>
              row?.paymentStatus === "cancel" && "bg-red-200 text-red-500"
            }
            customTableClass="print:font-arial"
            customTdClass="py-0 print:py-0 print:font-arial"
            customTfClass="text-right whitespace-nowrap print:font-bold"
            responsive
            search
            sort
            print
            pageStyle={pageStyle}
            sumFields={["amount"]}
            backBtn
            serialized
            tableHeightClass="2xl:h-[calc(100vh-185px)] h-[calc(100vh-160px)]"
            pagination
            totalPages={totalPages}
            limit={limit}
          />
        </div>
      </div>
    </div>
  );
}
