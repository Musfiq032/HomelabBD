"use client";

import React, { useRef, useState } from "react";
import { format } from "date-fns";
import "core-js";
import { GroupByHelper } from "@/helpers/groupByHelper";
import Button from "@/components/ui/button/Button";
import { PrinterIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { getUser } from "@/lib/getUser";
import { useRouter } from "next/navigation";
import { printComponent } from "@/helpers/printUtility";
import toastSuccess from "@/helpers/toastSuccess";
import toastError from "@/helpers/toastError";

const pageStyle = `
@page{
    size: portrait;
    margin: 30px;  
}
`;

export default function ServiceWiseOrderTable({
  serviceWiseOrders,
  startDate,
  endDate,
}: {
  serviceWiseOrders: any[];
  startDate: any;
  endDate: any;
}) {
  const user = getUser();
  const [heading, setHeading] = useState<any>("All");
  const [data, setData] = useState<any[]>(serviceWiseOrders);
  const componentRef = useRef(null);

  const router = useRouter();

  const dataGroupByDivision = GroupByHelper.groupBy(
    serviceWiseOrders,
    ({ _id }: { _id: any }) => _id.serviceDivision
  );
  const dataGroupByGroup = GroupByHelper.groupBy(
    serviceWiseOrders,
    ({ _id }: { _id: any }) => _id.serviceGroup
  );
  const dataGroupByService = GroupByHelper.groupBy(
    serviceWiseOrders,
    ({ _id }: { _id: any }) => _id.serviceName
  );
  const sortedDataGroupByService = Object.keys(dataGroupByService)
    .sort((a, b) => a.localeCompare(b)) // Sort keys alphabetically
    .reduce((acc, key) => {
      acc[key] = dataGroupByService[key]; // Rebuild the object in sorted order
      return acc;
    }, {} as typeof dataGroupByService);

  // sort data alphabetically
  data.sort((a, b) => {
    const serviceNameA = a?._id?.serviceName[0]?.toLowerCase();
    const serviceNameB = b?._id?.serviceName[0]?.toLowerCase();

    if (serviceNameA < serviceNameB) {
      return -1;
    }
    if (serviceNameA > serviceNameB) {
      return 1;
    }
    return 0;
  });

  const handleButtonClick = (key: any, value: any) => {
    setHeading(key);
    setData(value);
  };

  const handlePrint = async (
    printRef: React.RefObject<any>,
    pageStyle?: string
  ) => {
    if (printRef.current) {
      // Ensure the DOM is updated and printRef is populated
      await new Promise((resolve) => setTimeout(resolve, 0));
      // Call the printComponent function
      await printComponent(printRef.current, pageStyle);
    }
  };

  const formatedStartDate = format(new Date(startDate), "dd-MMM-yyyy p");
  const formatedEndDate = format(new Date(endDate), "dd-MMM-yyyy p");

  const copyAllContactNumbers = async () => {
    const contactNumbers = data
      .flatMap((item: any) =>
        item?.orders
          ?.map((order: any) => order?.patient?.contactNo)
      )
      .filter((contact: any) => contact) // Remove undefined or empty values
      .join("\n"); // Join with a newline for better readability

    if (!contactNumbers) {
      toastError("No contact numbers found!");
      return;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(contactNumbers);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = contactNumbers;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }

      toastSuccess("Contacts copied successfully!");
    } catch (error) {
      toastError("Failed to copy contacts!");
    }
  };


  return (
    <div className="flex xl:flex-row flex-col 2xl:gap-4 gap-3">
      <div className="xl:w-80 w-full">
        <div className="xl:sticky 2xl:top-[70px] top-[60px] p-4 card 2xl:h-[calc(100vh-100px)] xl:h-[calc(100vh-80px)] overflow-auto">
          <div className="flex justify-between items-center border-b border-gray-500 mb-2 pb-1">
            <h3 className="font-bold text-textPrimary">All</h3>
          </div>
          <button
            className={`py-0 px-2 text-sm border block w-full text-left leading-tight ${heading === "All"
              ? "bg-primary/10 text-primary"
              : "focus:bg-primary/10 focus:text-primary hover:bg-gray-200"
              }`}
            onClick={() => {
              setData(serviceWiseOrders), setHeading("All");
            }}
          >
            All
          </button>
          <h3 className="font-bold text-textPrimary pt-3 mb-2 border-b border-gray-500">
            Service Division:
          </h3>
          {Object.entries(dataGroupByDivision).map(([key, value]) => (
            <button
              className={`py-0 px-2 text-sm border block w-full text-left leading-tight ${heading === key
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
              className={`py-0 px-2 text-sm border block w-full text-left leading-tight ${heading === key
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
            Service Name:
          </h3>
          {Object.entries(sortedDataGroupByService).map(([key, value]) => (
            <button
              className={`py-0 px-2 text-sm border block w-full text-left leading-tight ${heading === key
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
      <div className="px-4 w-full card">
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Service wise order
          </h2>
          <div>
            <Button
              variant="primary-light"
              className="py-1.5 px-2 mr-2 border-transparent"
              onClick={async () => await handlePrint(componentRef, pageStyle)}
            >
              <PrinterIcon className="h-5 w-5" />
            </Button>
            <Button
              variant="danger"
              className="py-1.5 px-2 border-transparent"
              onClick={() => router.back()}
            >
              <XMarkIcon className="h-5 w-5" />
            </Button>
          </div>
        </div>
        <div ref={componentRef}>
          <div className="print:px-5">
            <div className="text-center">
              <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
                {process.env.NEXT_PUBLIC_APP_NAME}
              </h1>
              <h2 className="hidden print:block text-black text-lg font-bold underline">
                Service wise order
              </h2>
              <p className="text-black">
                Date From {formatedStartDate} To {formatedEndDate}
              </p>
            </div>
            <div className="2xl:h-[calc(100vh-240px)] h-[calc(100vh-206px)] pb-4 overflow-auto print:overflow-visible">
              <table className="w-full table-auto">
                <thead>
                  <tr>
                    <th colSpan={20} className="sticky top-0 bg-white">
                      <h3 className="test-base font-bold text-black mb-2 print:mb-0 pb-0.5 pt-2 px-2 print:border-gray-600 border-b-4 border-double flex justify-between">
                        <span>{`Services of: ${heading}`}</span>
                        <button
                          className="ml-2 bg-blue-500 text-white text-xs px-2 py-0.5 rounded-3xl print:hidden cursor-pointer"
                          onClick={copyAllContactNumbers}
                        >
                          Copy contact
                        </button>
                      </h3>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data &&
                    data.map((item: any, index: number) => (
                      <>
                        <tr key={index}>
                          {item?.orders &&
                            item?.orders.length > 0 && (
                              <th
                                className="py-1 px-2 text-textPrimary font-bold print:text-sm text-left"
                                colSpan={5}
                              >
                                <span className="block pt-3">
                                  {" "}
                                  <span className="inline-block mr-4 underline">
                                    Service:
                                  </span>{" "}
                                  {item?._id?.serviceName}
                                </span>
                              </th>
                            )}
                        </tr>
                        {item?.orders &&
                          item?.orders.length > 0 && (
                            <tr>
                              <th className="py-0.5 px-2 text-textPrimary border-b border-gray-200 print:border-gray-700 text-left font-bold print:text-[13px] text-nowrap">
                                ORDER
                              </th>
                              <th className="py-0.5 px-2 text-textPrimary border-b border-gray-200 print:border-gray-700 text-left font-bold print:text-[13px] text-nowrap">
                                Patient Name
                              </th>
                              <th className="py-0.5 px-2 text-textPrimary border-b border-gray-200 print:border-gray-700 text-left font-bold print:text-[13px] text-nowrap">
                                Age & Gender
                              </th>
                              <th className="py-0.5 px-2 text-textPrimary border-b border-gray-200 print:border-gray-700 text-left font-bold print:text-[13px] text-nowrap">
                                Contact
                              </th>
                              <th className="py-0.5 px-2 text-textPrimary border-b border-gray-200 print:border-gray-700 text-left font-bold print:text-[13px] text-nowrap">
                                Address
                              </th>
                            </tr>
                          )}
                        {item?.orders &&
                          item?.orders?.map((order: any, index: number) => (
                            <tr key={index}>
                              <td className="py-0.5 px-2 border-b border-gray-200 print:font-medium print:border-gray-600 print:py-0 whitespace-nowrap print:text-[13px]">
                                {order?.ORDERID}
                              </td>
                              <td className="py-0.5 px-2 border-b border-gray-200 print:font-medium print:border-gray-600 print:py-0 print:text-[13px] text-nowrap">
                                {order?.patient?.name}
                              </td>
                              <td className="py-0.5 px-2 border-b border-gray-200 print:font-medium print:border-gray-600 print:py-0 whitespace-nowrap print:text-[13px]">
                                {order?.patient?.age && (
                                  <div className="flex">
                                    <span className="whitespace-nowrap block">
                                      {order?.patient?.age?.year > 1
                                        ? ` ${order?.patient?.age?.year} Years`
                                        : `${order?.patient?.age?.year} Year `}
                                      {order?.patient?.age?.month > 0 &&
                                        (order?.patient?.age?.month > 1
                                          ? ` ${order?.patient?.age?.month} Months`
                                          : `${order?.patient?.age?.month} Month `)}
                                      {order?.patient?.age?.day > 0 &&
                                        (order?.patient?.age?.day > 1
                                          ? ` ${order?.patient?.age?.day} Days`
                                          : `${order?.patient?.age?.day} Day`)}
                                    </span>
                                    <span className="capitalize">
                                      , {order?.patient?.gender}
                                    </span>
                                  </div>
                                )}
                              </td>
                              <td className="py-0.5 px-2 border-b border-gray-200 print:font-medium print:border-gray-600 print:py-0 whitespace-nowrap capitalize print:text-[13px]">
                                {order?.patient?.contactNo}
                              </td>
                              <td className="py-0.5 px-2 border-b border-gray-200 print:font-medium print:border-gray-600 print:py-0 print:text-[13px]">
                                {
                                  <span className="block">
                                    {order?.patient?.thana &&
                                      `${order?.patient?.thana}`}
                                    {order?.patient?.address &&
                                      `, ${order?.patient?.address}`}
                                  </span>
                                }
                              </td>
                            </tr>
                          ))}
                      </>
                    ))}
                </tbody>

                <tfoot className="hidden print:table-footer-group">
                  <tr>
                    <td colSpan={5} className="py-4">
                      <div className="flex justify-between whitespace-nowrap">
                        <span>
                          Print On: {format(new Date(), "dd/MM/yyyy p")}
                        </span>
                        <span>Print By: {user ? user?.name : ""}</span>
                        <span>
                          Powered By: {process.env.NEXT_PUBLIC_POWERED_BY}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
