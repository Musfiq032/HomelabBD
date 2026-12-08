"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import "core-js";
import Table from "@/components/ui/table/Table";
import { GroupByHelper } from "@/helpers/groupByHelper";

const pageStyle = `
@page{
    size: landscape;
    margin: 30px;  
}
`;

export default function SalaryEntryWiseTable({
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
  const [department, setDepartment] = useState<any>("All");
  const [designation, setDesignation] = useState<any>("All");

  const dataGroupByDepartament = GroupByHelper.groupBy(
    salaries,
    ({ employee }: { employee: any }) => employee[0]?.department
  );

  const dataGroupByDesignation = GroupByHelper.groupBy(
    salaries,
    ({ employee }: { employee: any }) => employee[0]?.designation
  );

  const filteredData = salaries.filter(
    (item: any) =>
      paymentType === "All" ||
      (paymentType === "due" && item?.due > 0) ||
      (paymentType === "paid" && item?.due <= 0)
  ).filter((item: any) =>
    department === "All" ||
    (department === item?.employee[0]?.department)
  ).filter((item: any) =>
    designation === "All" ||
    (designation === item?.employee[0]?.designation)
  );
  // filter end

  const columns = [
    {
      key: "employeeId",
      label: "Employee",
      render: (row: any) => (
        <div className="leading-tight">
          <span className="font-medium text-[13px]">
            {row?.employee[0]?.name} (ID: {row?.employeeId}){" "}
          </span>
          <span className="text-gray-700 block">
            {row?.employee[0]?.designation}
          </span>
        </div>
      ),
    },
    {
      key: "month",
      label: "Pay for",
      render: (row: any) => <span className="capitalize">{row?.month} {row?.year}</span>,
    },
    {
      key: "createdAt",
      label: "Entry on",
      render: (row: any) => (
        <div className="text-nowrap">{format(row?.createdAt, "d/MM/y p")}</div>
      ),
    },
    {
      key: "salary",
      label: "Salary",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.salary}</div>,
    },
    {
      key: "deduction",
      label: "Deduct",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.deduction}</div>,
    },
    {
      key: "netSalary",
      label: "Net",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.netSalary}</div>,
    },
    {
      key: "paid",
      label: "Paid",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.paid}</div>,
    },
    {
      key: "due",
      label: "Due",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.due}</div>,
    },
  ];

  const formatedStartDate = format(new Date(startDate), "dd-MMM-yyyy p");
  const formatedEndDate = format(new Date(endDate), "dd-MMM-yyyy p");

  return (
    <div>
      <div className="flex gap-4">
        <div className="w-80">
          <div className="sticky 2xl:top-[70px] top-[60px] p-4 card max-h-[85vh] overflow-auto">
            {/* Filter by payment type */}
            <h3 className="font-bold text-textPrimary mb-2 border-b border-gray-500">
              Payment Type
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
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${paymentType === "paid"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setPaymentType("paid");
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
                setPaymentType("due");
              }}
            >
              Due
            </button>
            {/* filter by department */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Department
            </h3>
            <button
              className={`py-0 px-2 text-sm border block w-full text-left whitespace-nowrap ${department === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setDepartment("All");
              }}
            >
              All
            </button>
            {Object.entries(dataGroupByDepartament).map(([key, value]) => (
              <button
                className={`py-0 px-2 text-sm border block w-full text-left whitespace-nowrap ${department === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => {
                  setDepartment(key);
                }}
              >
                {key}
              </button>
            ))}
            {/* filter by Designation */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Designation
            </h3>
            <button
              className={`py-0 px-2 text-sm border block w-full text-left whitespace-nowrap ${designation === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => setDesignation("All")}
            >
              All
            </button>
            {Object.entries(dataGroupByDesignation).map(([key, value]) => (
              <button
                className={`py-0 px-2 text-sm border block w-full text-left whitespace-nowrap ${designation === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => setDesignation(key)}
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
                  Salary (Entry Wise)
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
                    Salary (Entry Wise)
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
                  <span>{`Department: ${department}`}</span>
                  <span>{`Designation: ${designation}`}</span>
                  <span>{`Payment Type: ${paymentType}`}</span>
                </h3>
              </div>
            }
            columns={columns}
            data={filteredData}
            uniqueKey="_id"
            customTableClass="print:font-arial"
            customTdClass="py-0 print:py-0 print:font-arial"
            customTfClass="text-right whitespace-nowrap print:font-bold"
            responsive
            search
            sort
            print
            pageStyle={pageStyle}
            sumFields={["deduction", "netSalary", "paid", "due"]}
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
