"use client";

import Button from "@/components/ui/button/Button";
import { PrinterIcon, XMarkIcon } from "@heroicons/react/24/outline";
import React, { useRef } from "react";
import { format } from "date-fns";
import "core-js";
import { useRouter } from "next/navigation";
import numberToWords from "@/lib/numberToWords";
import { printComponent } from "@/helpers/printUtility";

const pageStyle = `
@page{
    size: portrait;
    margin: 0;  
}
`;

export default function SalarySummaryTable({
  data,
  startDate,
  endDate,
  user,
}: {
  data: any[];
  startDate: any;
  endDate: any;
  user: any;
}) {
  const componentRef = useRef(null);
  const router = useRouter();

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

  //  filter data
  const newPayment = data.filter((item: any) => item?.paymentType === "new");
  const duePayment = data.filter((item: any) => item?.paymentType === "due");

  const totalNewPayment = newPayment.length ? newPayment[0]?.totalAmount : 0;
  const totalNewEmployees = newPayment.length
    ? newPayment[0]?.totalEmployees
    : 0;

  const totalDuePayment = duePayment.length ? duePayment[0]?.totalAmount : 0;
  const totalDueEmployees = duePayment.length
    ? duePayment[0]?.totalEmployees
    : 0;

  // total salary
  const totalSalary = totalNewPayment + totalDuePayment;

  return (
    <div className="flex gap-5 max-w-4xl mx-auto">
      <div className="px-4 pb-6 w-full card overflow-hidden">
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Salary summary report
          </h2>
          <div>
            <Button
              variant="primary-light"
              className="py-1.5 px-2 border-transparent mr-2"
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
        <div ref={componentRef} className="p-14">
          <div className="max-w-7xl mx-auto">
            <div className="text-center">
              <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
                {process.env.NEXT_PUBLIC_APP_NAME}
              </h1>
              <h2 className="hidden print:block text-black text-lg font-bold underline">
                Salary summary report
              </h2>
              <p className="text-black">
                Date From {formatedStartDate} To {formatedEndDate}
              </p>
            </div>
            <h3 className="text-base font-bold text-textPrimary">Salary</h3>
            <div className="w-full overflow-auto print:overflow-visible px-5">
              <table className="w-full table-auto whitespace-nowrap print:whitespace-normal print:font-medium">
                <tbody>
                  <tr className="border-b">
                    <td>
                      Total New Payment (Total employee: {totalNewEmployees})
                    </td>
                    <td className="text-right">
                      {totalNewPayment ? totalNewPayment?.toFixed() : "0.00"}
                    </td>
                  </tr>
                  <tr>
                    <td className="pb-2">
                      (+) Total Due Payment (Total employee: {totalDueEmployees}
                      )
                    </td>
                    <td className="text-right pb-2">
                      {totalDuePayment ? totalDuePayment?.toFixed() : "0.00"}
                    </td>
                  </tr>
                  <tr className="border-t border-black">
                    <th className="text-right pt-2 w-full">Total Salary</th>
                    <th className="text-right pt-2">
                      <span className="w-52 block">
                        ৳ {totalSalary.toFixed()}/-
                      </span>
                    </th>
                  </tr>
                </tbody>
              </table>
            </div>
            <h3 className="text-base font-bold text-green-700 flex justify-between items-center mt-5">
              <span>
                Net Salary:{" "}
                <span className="capitalize text-sm font-semibold">
                  ({numberToWords(parseInt(totalSalary.toFixed()))})
                </span>
              </span>
              <span className="border-t-4 border-t-black border-double w-52 text-right mr-5">
                ৳ {totalSalary.toFixed()}/-
              </span>
            </h3>
          </div>

          <div className="print:flex hidden justify-between whitespace-nowrap pt-10">
            <span className="text-xs">
              Print On: {format(new Date(), "dd/MM/yyyy p")}
            </span>
            <span className="text-xs">Print By: {user ? user?.email : ""}</span>
            <span className="text-xs">Powered By: medisoftit.com</span>
          </div>
        </div>
      </div>
    </div>
  );
}
