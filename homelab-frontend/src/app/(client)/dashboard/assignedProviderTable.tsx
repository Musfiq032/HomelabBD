"use client";

import React from "react";
import Table from "@/components/ui/table/Table";
import { format } from "date-fns";

const pageStyle = `
  @page {
    // size: landscape;
    margin: 20px;
  }` ;

export default function AssignedProviderTable({
  assignedProviders,
  totalPages,
  limit,
}: {
  assignedProviders: any[];
  totalPages: number;
  limit: number;
}) {


  const columns = [
    {
      key: "scheduledDate",
      label: "Scheduled",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <div className="leading-tight">
            <strong>#{row?.ORDERID}</strong>
            <div className='flex flex-col mt-0.5'>
              <span className="inline-block text-nowrap">Date: {format(row?.scheduledDate, "dd/MM/yyyy")} </span>
              <span className="inline-block text-nowrap">Time: {row?.timeSlot} </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "order.hospital",
      label: "Hospital",
      render: (row: any) => (<p>{row?.order?.hospital?.name}</p>)
    },
    {
      key: "patientInfo",
      label: "Patient Info",
      render: (row: any) => {
        const name = row?.order?.patient?.name || 'Walk-in-patient';
        const age = row?.order?.patient?.age;
        const gender = row?.order?.patient?.gender?.charAt(0)?.toUpperCase();
        const address = row?.order?.patient?.address;
        const thana = row?.order?.patient?.thana;

        const ageString = age
          ? `${age?.year > 0 ? `${age.year}Y ` : ''}${age?.month > 0 ? `${age.month}M ` : ''}${age?.day > 0 ? `${age.day}D` : ''}`.trim()
          : '';

        return (
          <div className="leading-tight text-sm max-w-xs not-print:truncate">
            <p className="font-semibold truncate">{name}</p>
            {(ageString || gender) && (
              <p className="text-gray-700 not-print:whitespace-nowrap">
                {ageString} {gender && `| ${gender}`}
              </p>
            )}
            {address && (
              <p className="text-gray-700 not-print:truncate">{address}, {thana}</p>
            )}
          </div>
        );
      },
    },
    {
      key: "status",
      label: "Status",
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

            {status === "canceled" && row?.canceledBy && (
              <div className="text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-md p-1 mt-1">
                <p><span className="font-medium">By:</span> {row.canceledBy.name}</p>
                <p><span className="font-medium">Reason:</span> {row.cancellationReason}</p>
              </div>
            )}
          </div>
        );
      },
    },
  ];


  return (
    <div>
      {/* Table component */}
      <Table
        title="Assigned for collection"
        columns={columns}
        data={assignedProviders}
        caption={
          <div>
            <h1 className="hidden print:block text-black text-lg font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="hidden print:block text-black text-xl font-bold underline">
              Assigned for collection
            </h2>
          </div>
        }
        uniqueKey="_id"
        customTdClass="leading-tight border-b border-gray-300 py-2"
        responsive
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-160px)]"
        customTheadClass="z-10"
        customThClass="whitespace-nowrap bg-gray-200"
        // sort
        print
        tableStriped
        tableHover
        pagination
        search
        totalPages={totalPages}
        pageStyle={pageStyle}
        limit={limit}
        backBtn={true}
      />
    </div>
  );
}
