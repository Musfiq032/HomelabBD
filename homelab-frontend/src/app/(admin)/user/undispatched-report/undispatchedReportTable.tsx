"use client";

import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Textarea from "@/components/ui/form/Textarea";
import Modal from "@/components/ui/modal/Modal";
import Table from "@/components/ui/table/Table";
import { printComponent } from "@/helpers/printUtility";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import React, { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import Invoice from "@/components/invoice";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createReportDispatch } from "@/api-services/report-dispatch/createReportDispatch";

const pageStyle = `
  @page {
    size: A5 portrait;
    margin: 0;
  }` ;

export default function UndispatchedReportTable({
  orders,
  totalPages,
  limit,
}: {
  orders: any[];
  totalPages: number;
  limit: number;
}) {
  // money receipt print
  const [isPrinting, setIsPrinting] = useState(false);
  const printRef = useRef(null);
  const [moneyReceiptData, setMoneyReceiptData] = useState();

  const [loading, setLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);

  const pathname = usePathname();

  function openModal() {
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }

  // print related function
  const handlePrint = async (printRef: React.RefObject<any>, pageStyle?: string) => {
    setIsPrinting(true)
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

  const handlePrintInvoice = async (ORDERID: any) => {
    const { data } = await getSingleOrderClient(ORDERID);
    if (data) {
      setMoneyReceiptData(data);
      setIsPrinting(true);
      await handlePrint(printRef, pageStyle);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const payload = {
        ORDERID: orderData?.ORDERID,
        deliveryMethod: (formData.get("deliveryMethod") ?? "") as string,
        note: (formData.get("note") ?? "") as string,
      };

      const nonEmptyPayload = removeEmptyFields(payload)

      const result = await createReportDispatch(nonEmptyPayload);
      if (result && result.success === true) {
        tagRevalidate("report-dispatch");
        tagRevalidate("order");
        closeModal();
      }
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: "ORDERID",
      label: "ORDERID",
      customClass: "whitespace-nowrap",
      render: (row: any) => {
        return (
          <div className='flex flex-col text-left whitespace-nowrap'>
            <button
              className="underline text-[#000186] print:no-underline cursor-pointer text-left"
              onClick={() => handlePrintInvoice(row.ORDERID)}
            >
              #{row.ORDERID}
            </button>
            <span className="inline-block text-nowrap">{format(row?.createdAt, "dd/MM/yyyy p")} </span>
          </div>
        );
      },
    },
    {
      key: "hospital.name",
      label: "Hospital"
    },
    {
      key: "patientInfo",
      label: "Patient Info",
      customClass: "max-w-52",
      render: (row: any) => {
        const name = row?.patient?.name || 'Walk-in-patient';
        const age = row?.patient?.age;
        const gender = row?.patient?.gender?.charAt(0)?.toUpperCase();

        const ageString =
          age
            ? `${age?.year > 0 ? `${age.year}Y ` : ''}${age?.month > 0 ? `${age.month}M ` : ''}${age?.day > 0 ? `${age.day}D` : ''}`
            : '';

        return (
          <div className="leading-tight max-w-52">
            <p className="font-medium truncate">{name}</p>
            <p className="text-sm text-gray-600 whitespace-nowrap">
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
        <ul className='pl-4 list-disc max-w-52 truncate'>
          {
            row?.orderItems?.map((item: any) => <li key={item?.service} className='leading-none whitespace-nowrap print:whitespace-normal'>{item?.service}</li>)
          }
        </ul>
      ),
    },
    {
      key: "combinedStatus",
      label: "Status",
      customClass: "text-center w-60",
      render: (row: any) => {
        const statusColors: Record<string, { bg: string; text: string }> = {
          pending: { bg: "bg-[#FFC107]/[.12]", text: "text-[#917322]" },
          confirmed: { bg: "bg-[#17a2b8]/[.12]", text: "text-[#17a2b8]" },
          "assigned-provider": { bg: "bg-[#007BFF]/[.12]", text: "text-[#007BFF]" },
          "sample-collected": { bg: "bg-[#6610f2]/[.12]", text: "text-[#6610f2]" },
          processing: { bg: "bg-[#6f42c1]/[.12]", text: "text-[#6f42c1]" },
          "report-delivered": { bg: "bg-[#28A745]/[.12]", text: "text-[#28A745]" },
          canceled: { bg: "bg-[#FF0000]/[.12]", text: "text-[#FF0000]" },
        };

        const paymentColors: Record<string, string> = {
          paid: "#28A745",
          "discount-paid": "#28A745",
          "partial-paid": "#6f42c1",
          refunded: "#FF0000",
          "partial-refund": "#FF0000",
          unpaid: "#917322",
        };

        const status = row?.status ?? "";
        const paymentStatus = row?.paymentStatus ?? "";

        const { bg, text } = statusColors[status] || { bg: "bg-gray-200", text: "text-gray-800" };
        const paymentColor = paymentColors[paymentStatus] || "#6c757d"; // default muted

        return (
          <div className={`${bg} ${text} font-medium rounded-full text-xs px-4 py-1 inline-flex items-center justify-center space-x-1 text-nowrap`}>
            <span className="capitalize" style={{ color: paymentColor }}>
              {paymentStatus.replace("-", " ")}
            </span>
            <span className="text-gray-400 font-semibold">|</span>
            <span className="capitalize">
              {status.replace("-", " ")}
            </span>
          </div>
        );
      },
    },
    {
      key: "action",
      label: "Action",
      customClass: "bg-white sticky right-0 print:hidden w-16 z-[941]",
      customDataClass: (row: any) =>
        "sticky right-0  w-16 bg-white 2xl:bg-transparent print:hidden z-[940]",
      render: (row: any) => {
        if (row?.status === "canceled") {
          return <span className="text-red-500 italic">N/A</span>;
        } else if (row?.due > 0) {
          return <span className="text-red-500 italic">Due Amount exists</span>;
        }
        return (
          <Button
            variant="primary"
            className="text-nowrap"
            onClick={async () => {
              const { data } = await getSingleOrderClient(row?.ORDERID);
              setOrderData(data);
              openModal();
            }}
          >
            Dispatch report
          </Button>
        )
      }
    },
  ];

  return (
    <div className="px-3">
      <div className="pt-3 border-b border-b-gray-200 flex space-x-6">
        <Link
          href="/user/undispatched-report"
          className={`relative pb-3 px-1 transition-colors duration-200 text-sm font-medium ${pathname === "/user/undispatched-report"
            ? "text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Pending Reports
        </Link>
        <Link
          href="/user/dispatched-report"
          className={`relative pb-3 px-1 transition-colors duration-200 text-sm font-medium ${pathname === "/user/dispatched-report"
            ? "text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
        >
          Dispatched Reports
        </Link>
      </div>
      {/* Table component */}
      <Table
        title="Undispatched Reports"
        columns={columns}
        data={orders}
        caption={
          <div>
            <h1 className="hidden print:block pt-3 text-black text-lg font-bold">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <h2 className="hidden print:block text-black text-xl font-bold underline">
              Undispatched Reports
            </h2>
          </div>
        }
        uniqueKey="ORDERID"
        customTdClass="py-0.5 print:py-0 leading-tight"
        responsive
        searchServer
        searchPlaceholder="ID/HID, name & contact no"
        tableHeightClass="2xl:h-[calc(100vh-210px)] h-[calc(100vh-205px)]"
        customThClass="whitespace-nowrap bg-gray-200"
        sort
        print
        tableStriped
        tableHover
        pagination
        customTfClass="text-right whitespace-nowrap"
        totalPages={totalPages}
        limit={limit}
        backBtn={true}
        filterColumns
      />

      {isOpen && (
        <Modal
          onCloseModal={closeModal}
          openModal={isOpen}
          className="max-w-3xl"
          title={`Dispatch report for ORDERID: ${orderData?.ORDERID}, HID: ${orderData?.HID ?? 'N/A'}`}
          titleClassName="text-[#065a78]"
        >
          <div>
            <hr className="mb-2" />
            <div className="border rounded border-gray-200 p-2 leading-tight bg-blue-100">
              <div className="flex gap-3 items-center">
                <p className="font-medium truncate">Patient: {orderData?.patient?.name}</p>
                <p className="text-sm text-gray-600 whitespace-nowrap">
                  {(() => {
                    const age = orderData?.patient?.age;
                    const gender = orderData?.patient?.gender;

                    const ageParts = [];
                    if (age?.year > 0) ageParts.push(`${age.year}Y`);
                    if (age?.month > 0) ageParts.push(`${age.month}M`);
                    if (age?.day > 0) ageParts.push(`${age.day}D`);

                    const ageString = ageParts.join(' ');
                    const genderString = gender ? `| ${gender}` : '';

                    return `${ageString} ${genderString}`.trim();
                  })()}
                </p>

                <p>, {orderData?.patient?.thana}</p>
              </div>
              <p>Hospital: {orderData?.hospital?.name}</p>
              <p>Collection Date: {format(orderData?.sampleCollectionDate, 'dd-MMM-yyyy')}, {orderData?.timeSlot}</p>
            </div>
            <form
              onSubmit={handleSubmit}
              className="card p-4 border grid gap-3 mt-3"
            >
              <div className="grid gap-3">
                <Input name="deliveryMethod" label="Delivery Method*" list="suggestions" required />
                <datalist id="suggestions">
                  <option value="Courier service" />
                  <option value="In-house delivery" />
                  <option value="Other" />
                </datalist>
                <Textarea name="note" label="Note" />
              </div>
              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center text-base"
                loading={loading}
              >
                Dispatch Report
              </Button>
            </form>
          </div>
        </Modal>
      )}

      {isPrinting && (
        <div style={{ display: "none" }}>
          <div ref={printRef} >
            <div className="w-[140mm] mx-auto">
              <Invoice data={moneyReceiptData} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
