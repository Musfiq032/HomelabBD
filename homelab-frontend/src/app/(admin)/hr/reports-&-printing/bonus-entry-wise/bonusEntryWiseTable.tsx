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

export default function BonusEntryWiseTable({
  bonuses,
  startDate,
  endDate,
  totalPages,
  limit,
  page,
}: {
  bonuses: any[];
  startDate: any;
  endDate: any;
  totalPages: number;
  limit: number;
  page: any;
}) {
  const [createdBy, setCreatedBy] = useState<any>("All");
  const [bonus, setBonus] = useState<any>("All");

  const dataGroupByPaymentBy = GroupByHelper.groupBy(
    bonuses,
    ({ createdBy }: { createdBy: any }) => createdBy[0]?.name
  );

  const dataGroupByBonus = GroupByHelper.groupBy(
    bonuses,
    ({ bonus }: { bonus: any }) => bonus
  );


  const filteredData = bonuses.filter((item: any) =>
    createdBy === "All" ||
    (createdBy === item?.createdBy[0]?.name)
  ).filter((item: any) =>
    bonus === "All" ||
    (bonus === item?.bonus)
  )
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
      key: "bonus",
      label: "Pay for",
      render: (row: any) => <span className="capitalize">{row?.bonus}</span>,
    },
    {
      key: "createdAt",
      label: "Entry on",
      render: (row: any) => (
        <div className="text-nowrap">{format(row?.createdAt, "d/MM/y p")}</div>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      customClass: "text-right text-nowrap",
      render: (row: any) => <div className="text-right">{row?.amount}</div>,
    },
  ];

  const formatedStartDate = format(new Date(startDate), "dd-MMM-yyyy p");
  const formatedEndDate = format(new Date(endDate), "dd-MMM-yyyy p");

  return (
    <div>
      <div className="flex gap-4">
        <div className="w-80">
          <div className="sticky 2xl:top-[70px] top-[60px] p-4 card max-h-[85vh] overflow-auto">
            {/* filter by payment by start */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Paid By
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
                className={`py-0 px-2 text-sm border block w-full text-left whitespace-nowrap ${createdBy === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => {
                  setCreatedBy(key);
                }}
              >
                {key}
              </button>
            ))}
            {/* End of filter by patment by */}
            {/* filter by department start */}
            <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
              Pay for
            </h3>
            <button
              className={`py-0 px-2 text-sm border block w-full text-left whitespace-nowrap ${bonus === "All"
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              onClick={() => {
                setBonus("All");
              }}
            >
              All
            </button>
            {Object.entries(dataGroupByBonus).map(([key, value]) => (
              <button
                className={`py-0 px-2 text-sm border block w-full text-left whitespace-nowrap ${bonus === key
                  ? "bg-primary/10 text-primary"
                  : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                  }`}
                key={key}
                onClick={() => {
                  setBonus(key);
                }}
              >
                {key}
              </button>
            ))}
            {/*End of filter by department */}

          </div>
        </div>
        <div className="px-4 pb-6 w-full card">
          {/* Table component */}
          <Table
            title={
              <div className="flex items-baseline justify-center gap-1">
                <h2 className="text-black text-xl font-bold">
                  Bonus payment (Entry Wise)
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
                    Bonus payment (Entry Wise)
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
                  <span>{`Pay for: ${bonus}`}</span>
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
