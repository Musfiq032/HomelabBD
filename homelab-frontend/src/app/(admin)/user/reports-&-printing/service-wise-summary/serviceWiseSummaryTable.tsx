"use client";

import Table from "@/components/ui/table/Table";
import React, { useState } from "react";
import { format } from "date-fns";
import "core-js";
import { GroupByHelper } from "@/helpers/groupByHelper";

export default function ServiceWiseSummaryTable({
  serviceWiseSummaries,
  startDate,
  endDate,
  user,
}: {
  serviceWiseSummaries: any[];
  startDate: any;
  endDate: any;
  user: any;
}) {
  const [heading, setHeading] = useState<any>("All");
  const [data, setData] = useState<any[]>(serviceWiseSummaries);

  const dataGroupByDivision = GroupByHelper.groupBy(
    serviceWiseSummaries,
    ({ _id }: { _id: any }) => _id.serviceDivision
  );
  const dataGroupByGroup = GroupByHelper.groupBy(
    serviceWiseSummaries,
    ({ _id }: { _id: any }) => _id.serviceGroup
  );

  const handleButtonClick = (key: any, value: any) => {
    setHeading(key);
    setData(value);
  };

  const columns = [
    {
      key: "_id.serviceName",
      label: "Service Name",
      render: (row: any) => <div>{row?._id.serviceName}</div>,
    },
    {
      key: "count",
      label: "Qty",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => <div className="text-right">{row?.count}</div>,
    },
    {
      key: "pending",
      label: "Pending",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => <div className="text-right">{row?.pending}</div>,
    },
    {
      key: "confirmed",
      label: "Confirmed",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => <div className="text-right">{row?.confirmed}</div>,
    },
    {
      key: "assignedProvider",
      label: "Assigned",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => <div className="text-right">{row?.assignedProvider}</div>,
    },
    {
      key: "sampleCollected",
      label: "Collected",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => <div className="text-right">{row?.sampleCollected}</div>,
    },
    {
      key: "reported",
      label: "Reported",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => <div className="text-right">{row?.reported}</div>,
    },
    {
      key: "canceled",
      label: "Canceled",
      customClass: "text-right whitespace-nowrap",
      render: (row: any) => <div className="text-right">{row?.canceled}</div>,
    },
  ];

  const formatedStartDate = format(new Date(startDate), "dd-MMM-yyyy p");
  const formatedEndDate = format(new Date(endDate), "dd-MMM-yyyy p");

  return (
    <div className="flex xl:flex-row flex-col 2xl:gap-4 gap-3">
      <div className="xl:w-96 w-full">
        <div className="sticky 2xl:top-[70px] top-[60px] p-4 card max-h-[85vh] overflow-auto">
          <h3 className="font-bold text-textPrimary mb-2 border-b border-gray-500">
            All
          </h3>
          <button
            className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${heading === "All"
              ? "bg-primary/10 text-primary"
              : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
              }`}
            onClick={() => {
              setData(serviceWiseSummaries), setHeading("All");
            }}
          >
            All
          </button>
          <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
            Service Division:
          </h3>
          {Object.entries(dataGroupByDivision).map(([key, value]) => (
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${heading === key
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              key={key}
              onClick={() => handleButtonClick(key, value)}
            >
              {key}
            </button>
          ))}
          <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
            Service Group:
          </h3>
          {Object.entries(dataGroupByGroup).map(([key, value]) => (
            <button
              className={`py-0.5 px-2 text-sm border block w-full text-left whitespace-nowrap cursor-pointer ${heading === key
                ? "bg-primary/10 text-primary"
                : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
                }`}
              key={key}
              onClick={() => handleButtonClick(key, value)}
            >
              {key}
            </button>
          ))}
        </div>
      </div>
      <div className="px-4 pb-6 w-full card">
        {/* Table component */}
        <Table
          title="Service wise summary"
          caption={
            <div>
              <h1 className="hidden print:block pt-3 text-black text-xl font-bold">
                {process.env.NEXT_PUBLIC_APP_NAME}
              </h1>
              <h2 className="hidden print:block text-black text-xl font-bold underline">
                Service wise summary
              </h2>
              <p className="text-black">
                Date From {formatedStartDate} To {formatedEndDate}
              </p>
              <h3 className="test-base font-bold text black pt-2 underline">
                {heading}
              </h3>
            </div>
          }
          columns={columns}
          data={data}
          uniqueKey="_id.serviceName"
          customTfClass="text-right whitespace-nowrap"
          customTdClass="print:text-sm print:font-arial py-0"
          responsive
          sumFields={[
            "count",
            "pending",
            "canceled",
            "reported",
            "sampleCollected",
            "assignedProvider",
            "confirmed",
          ]}
          search
          sort
          print
          backBtn
          tableHeightClass="2xl:max-h-[calc(100vh-185px)] max-h-[calc(100vh-160px)]"
        />
      </div>
    </div>
  );
}
