"use client";

import Table from "@/components/ui/table/Table";
import React from "react";
import 'core-js';


const pageStyle = `
  @page {
    margin: 40px 0px 20px 0;
  }` ;


export default function ServicesTable({
    services,
    totalPages,
    page,
    limit,
}: {
    services: any[];
    totalPages: number;
    page: any;
    limit: number;
}) {


    const columns = [
        {
            key: "name", label: "Name", render: (row: any) => (
                <div className="max-w-2xs truncate" title={row?.name}>
                    {row?.name}
                </div>
            ),
        },
        {
            key: "sampleType", label: "Sample", render: (row: any) => (
                <div className="max-w-24 truncate" title={row?.sampleType}>
                    {row?.sampleType}
                </div>
            ),
        },
        {
            key: "priceVariant?.hospital",
            label: "Hospital",
            render: (row: any) => row?.priceVariant?.map((item: any) => (
                <div className="max-w-40 truncate" key={item._id} title={item?.hospital}>
                    {item?.hospital}
                </div>
            )),
        },
        {
            key: "b2c",
            label: "B2C (৳)",
            customClass: "text-right whitespace-nowrap",
            render: (row: any) => row?.priceVariant?.map((item: any) => (
                <div key={item._id} className="text-right">
                    <span className="font-semibold text-green-700">{item?.price}</span>
                </div>
            )),
        },
        {
            key: "b2b",
            label: "B2B (৳)",
            customClass: "text-right whitespace-nowrap",
            render: (row: any) => row?.priceVariant?.map((item: any) => (
                <div key={item._id} className="text-right">
                    <span className="font-semibold text-red-700">{item?.B2B}</span>
                </div>
            )),
        },
        {
            key: "agent",
            label: "Agent(৳)",
            customClass: "text-right whitespace-nowrap",
            render: (row: any) => row?.priceVariant?.map((item: any) => (
                <div key={item._id} className="text-right">
                    <span className="font-semibold text-red-700">{item?.agent}</span>
                </div>
            )),
        },
        {
            key: "discount",
            label: "Discount",
            customClass: "text-right whitespace-nowrap",
            render: (row: any) => row?.priceVariant?.map((item: any) => (
                <div key={item._id} className="text-right">
                    <span className="font-semibold text-red-700">{((item?.discount / 100) * item?.price)?.toFixed()} <span className="font-thin text-gray-500">({item?.discount}%)</span></span>
                </div>
            )),
        },
        {
            key: "servicePeriod",
            label: "TAT",
            customClass: "text-right whitespace-nowrap",
            render: (row: any) => (
                <div className="text-right">
                    {row?.servicePeriod} D
                </div>
            ),
        },
    ];

    return (
        <div className="max-w-screen-xl mx-auto">
            <div className="px-4 pb-6 w-full card">
                {/* Table component */}
                <Table
                    title="Services"
                    caption={
                        <div className="hidden print:block print:pb-2">
                            {/* Main Header */}
                            <div className="text-center border-b border-gray-300 pb-2">
                                <h1 className="text-2xl font-bold text-black">
                                    {process.env.NEXT_PUBLIC_APP_NAME || "Homelab BD"}
                                </h1>
                                <h2 className="text-lg font-semibold text-gray-700">
                                    Medical Diagnostic Services
                                </h2>
                                <div className="text-sm text-gray-600 mt-1">
                                    <p>Address: Sher-e-Bangla Nagar, Dhaka-1207</p>
                                    <p>Phone: 01337-460997 | www.homelabbd.com</p>
                                </div>
                            </div>

                            {/* Report Info */}
                            <div className="flex justify-between items-center pt-2">
                                <div className="text-sm text-gray-700">
                                    Printed on: {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
                                </div>
                                <div className="text-sm font-medium text-red-500">
                                    Sheet {page} of {Math.ceil(totalPages / limit)}
                                </div>
                            </div>
                        </div>
                    }
                    columns={columns}
                    data={services}
                    uniqueKey="_id"
                    customThClass="bg-gray-200"
                    customTdClass="print:text-sm py-1 print:py-0.5 text-nowrap"
                    customTfClass="text-right"
                    responsive
                    searchServer
                    searchPlaceholder={"By name & service group"}
                    pagination
                    pageStyle={pageStyle}
                    totalPages={totalPages}
                    limit={limit}
                    copyableColumns={["name"]}
                    filterColumns
                    print
                    tableStriped
                    serialized
                    tableHover
                    backBtn={true}
                    tableHeightClass="2xl:h-[calc(100vh-185px)] h-[calc(100vh-160px)]"
                />
            </div>
        </div>
    );
}
