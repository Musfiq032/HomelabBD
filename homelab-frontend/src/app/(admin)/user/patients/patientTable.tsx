"use client";

import React from "react";
import Table from "@/components/ui/table/Table";

export default function PatientTable({
  patients,
  totalPages,
  limit,
}: {
  patients: any[];
  totalPages: number;
  limit: number;
}) {


  const columns = [
    {
      key: "name",
      label: "Name",
    },
    {
      key: "age",
      label: "Age & sex",
      render: (row: any) => {
        const age = row?.age;
        const gender = row?.gender?.charAt(0)?.toUpperCase();

        const ageString =
          age
            ? `${age?.year > 0 ? `${age.year}Y ` : ''}${age?.month > 0 ? `${age.month}M ` : ''}${age?.day > 0 ? `${age.day}D` : ''}`
            : '';

        return (
          <div className="leading-tight">
            <p className="text-sm text-gray-600 whitespace-nowrap">
              {ageString} {gender && `| ${gender}`}
            </p>
          </div>
        );
      },
    },
    {
      key: "contactNo",
      label: "Contact",
    },
    {
      key: "thana",
      label: "Thana",
    },
    {
      key: "district",
      label: "District ",
    },
    {
      key: "address",
      label: "Address",
    },
  ];


  return (
    <div>
      {/* Table component */}
      <Table
        title="Patients"
        columns={columns}
        data={patients}
        caption={
          <div>
            <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="hidden print:block text-black text-xl font-bold underline">
              Patients
            </h2>
          </div>
        }
        uniqueKey="_id"
        customTdClass="py-0.5 print:py-0 leading-tight"
        responsive
        searchServer
        searchPlaceholder="Name & contact no"
        tableHeightClass="2xl:h-[calc(100vh-175px)] h-[calc(100vh-160px)]"
        customThClass="whitespace-nowrap bg-gray-200"
        // sort
        copyableColumns={["contactNo"]}
        print
        tableStriped
        tableHover
        pagination
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
        filterColumns
      />
    </div>
  );
}
