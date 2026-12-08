"use client";

import React, { useEffect } from "react";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useRef, useState } from "react";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import { paymentMethodOptions } from "@/lib/selectOptions";
import Button from "@/components/ui/button/Button";
import toastError from "@/helpers/toastError";
import { printComponent } from "@/helpers/printUtility";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import convertStringToNumber from "@/helpers/convertStringToNumber";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";
import { dueCollection } from "@/api-services/order/dueCollection";
import { useRouter } from "next/navigation";
import tagRevalidate from "@/lib/tagRevalidate";
import Invoice from "@/components/invoice";

const pageStyle = `
@page {
    size: A5 portrait;
    margin: 0;
  }` ;

export default function DueCollectionForm({ data }: { data: any }) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const printRef = useRef(null);
  const [moneyReceiptData, setMoneyReceiptData] = useState();
  const [patient, setPatient] = useState<any>(data?.patient);
  const [orderData, setOrderData] = useState<any | null>(data);
  const [receivedAmount, setReceivedAmount] = useState(0);

  const router = useRouter();

  const handleSearchBill = async (id: string) => {
    if (id.length >= 8) {
      const { data } = await getSingleOrderClient(id);
      if (data) {
        setOrderData(data);
        setPatient(data?.patient);
      } else {
        setOrderData(null);
        setPatient(null);
      }
    } else {
      setOrderData(null);
      setPatient(null);
    }
  };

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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      if (orderData?.ORDERID) {
        const receivedAmount = (formData.get("receivedAmount") ?? "") as string;
        const receivedAmountAsNumber: number =
          convertStringToNumber(receivedAmount);

        if (!(orderData?.due > 0)) {
          toastError("No due amount found");
          setLoading(false);
          return false;
        } else if (isNaN(receivedAmountAsNumber)) {
          toastError("Invalid received amount");
          setLoading(false);
          return false;
        }

        const payment = {
          paymentMethod: (formData.get("paymentMethod") ?? "") as string,
          note: (formData.get("note") ?? "") as string,
        };
        const nonEmptyPayment = removeEmptyFields(payment);

        const payload = {
          receivedAmount:
            isNaN(receivedAmountAsNumber) ||
              orderData?.due > receivedAmountAsNumber
              ? receivedAmountAsNumber
              : orderData?.due,
          payment: nonEmptyPayment,
        };

        const nonEmptyPayload = removeEmptyFields(payload);
        nonEmptyPayload.payment = nonEmptyPayment as never;

        const result = await dueCollection(orderData.ORDERID, payload);
        if (result && result.success === true) {
          setMoneyReceiptData(result.data);
          tagRevalidate('order')
          setIsPrinting(true);
          await handlePrint(printRef, pageStyle);

          // reset data
          resetForm();
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setLoading(false);
    if (formRef.current) {
      formRef.current.reset();
    }
    setPatient(null);
    setOrderData(null);
    setReceivedAmount(0);
  };

  const patientInfoTableData = [
    { label: "Name", value: patient?.name },
    {
      label: "Age",
      value: patient?.age && (
        <span>
          {patient?.age?.year > 1
            ? ` ${patient?.age?.year} Years`
            : `${patient?.age?.year} Year `}
          {patient?.age?.month > 0 &&
            (patient?.age?.month > 1
              ? ` ${patient?.age?.month} Months`
              : `${patient?.age?.month} Month `)}
          {patient?.age?.day > 0 &&
            (patient?.age?.day > 1
              ? ` ${patient?.age?.day} Days`
              : `${patient?.age?.day} Day`)}
        </span>
      ),
    },
    { label: "Gender", value: patient?.gender },
    { label: "Contact", value: patient?.contactNo }, ,
    { label: "Thana/Area", value: patient?.thana },
    { label: "District", value: patient?.district },
    { label: "Address", value: patient?.address },
    { label: "Email", value: patient?.email },
  ];

  return (
    <div className="card md:h-screen">
      <div className="border-b border-gray-200 2xl:p-4 p-3 flex items-center justify-between">
        <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
          Due <span className="md:inline hidden">collection</span>
        </h2>
        <div className="flex items-center gap-2 justify-end">
          <div className="flex items-center border border-gray-200 rounded-full">
            <input
              onChange={(e: any) => handleSearchBill(e.target.value)}
              type="text"
              placeholder="Search..."
              className="text-base block w-full text-textPrimary placeholder:text-textSecondary py-0.5 px-2 rounded-tl-full rounded-bl-full"
              required
              defaultValue={data?.ORDERID}
              autoFocus
            />
            <span className=" text-primary bg-primary/10 px-2 py-1 rounded-tr-full rounded-br-full">
              <MagnifyingGlassIcon className="w-5 h-5" />
            </span>
          </div>
          <Button
            type="button"
            variant="danger"
            className="py-1.5 px-2 border-transparent cursor-pointer"
            onClick={() => router.back()}
          >
            <XMarkIcon className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <form ref={formRef} onSubmit={handleSubmit} className="grid grid-cols-12 h-full">
        <div className="lg:col-span-7 col-span-full border-r 2xl:p-4 p-3 h-full">
          <div className="flex flex-col justify-between h-full">
            <div className="md:sticky 2xl:top-[85px] top-[69px]">

              <div className="w-full overflow-auto 2xl:max-h-80 max-h-44 2xl:pb-0 md:pb-20">
                <table className="w-full mt-1 text-nowrap">
                  <thead>
                    <tr>
                      <th className="py-1 px-2 text-textPrimary border-b border-gray-200 bg-zinc-200 text-left font-semibold">
                        Sl
                      </th>
                      <th className="py-1 px-2 text-textPrimary border-b border-gray-200 bg-zinc-200 text-left font-semibold">
                        Service Name
                      </th>
                      <th className="py-1 px-2 text-textPrimary border-b border-gray-200 bg-zinc-200 text-left font-semibold">
                        Price
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderData &&
                      orderData.orderItems?.map(
                        (orderItem: any, index: number) => (
                          <tr
                            key={orderItem._id}
                            className={""}
                          >
                            <td className="py-1 px-2 border-b border-gray-200 w-6">
                              {index + 1}
                            </td>
                            <td
                              className="py-1 px-2 border-b border-gray-200"
                              title={orderItem?.service}
                            >
                              <span className="max-w-60 truncate block whitespace-nowrap">
                                {orderItem?.service}
                              </span>
                            </td>
                            <td className="py-1 px-2 border-b border-gray-200">
                              {orderItem?.price}
                            </td>
                          </tr>
                        )
                      )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="mt-7 md:sticky bottom-5 bg-white border rounded 2xl:p-4 p-3">
              <div className="md:flex space-x-4 justify-between">
                <div className="space-y-2 md:w-1/3 w-full md:mb-0 mb-3">
                  <Textarea
                    placeholder="Note"
                    name="note"
                    className="text-sm"
                  />
                  <div className="h-px bg-gray-300"></div>
                  <Select
                    options={paymentMethodOptions}
                    name="paymentMethod"
                    label="Payment Method"
                    className="text-sm"
                    defaultValue="cash"
                  />
                </div>
                <div className="grid grid-cols-2 space-y-1 md:w-2/3 text-right items-center">
                  <p className="text-textSecondary">Subtotal:</p>
                  <p>{orderData?.subtotal} TK</p>
                  <p className="text-textSecondary">Discount (Amount) :</p>
                  <div className="relative  ml-auto w-1/2">
                    <div className="ext-sm border rounded py-1 pl-2 pr-6">
                      {orderData?.discountAmount || 0}
                    </div>
                    <span className="absolute top-1/2 right-2 -translate-y-1/2">
                      TK
                    </span>
                  </div>
                  <p className="text-textSecondary">Discount (Percent) :</p>
                  <div className="relative  ml-auto w-1/2">
                    <div className="ext-sm border rounded py-1 pl-2 pr-6">
                      {orderData?.discountPercent || 0}
                    </div>
                    <span className="absolute top-1/2 right-2 -translate-y-1/2">
                      %
                    </span>
                  </div>

                  <p className="text-textPrimary font-bold">
                    Collection Charge :
                  </p>
                  <p className="text-textPrimary font-bold">
                    {orderData && orderData?.collectionCharge}{" "}
                    TK
                  </p>

                  <p className="text-textPrimary font-bold">
                    Material Cost :
                  </p>
                  <p className="text-textPrimary font-bold">
                    {orderData && orderData?.materialCost}{" "}
                    TK
                  </p>

                  <p className="text-textPrimary font-bold">
                    Net Payable Amount :
                  </p>
                  <p className="text-textPrimary font-bold">
                    {orderData && orderData?.subtotal - orderData?.discountAmount + orderData?.collectionCharge + orderData?.materialCost}{" "}
                    TK
                  </p>
                  <p className="text-textPrimary font-bold">Total Received :</p>
                  {orderData ? (
                    <p className="text-textPrimary font-bold">
                      {Number(orderData?.receivedAmount) +
                        Number(receivedAmount) >
                        Number(orderData?.total)
                        ? Number(orderData?.total)
                        : Number(orderData?.receivedAmount) +
                        Number(receivedAmount)}{" "}
                      Tk
                    </p>
                  ) : (
                    <span className="text-textPrimary font-bold">0 Tk</span>
                  )}
                  <p className="text-textPrimary font-bold">Total Refund :</p>
                  {
                    <p className="text-textPrimary font-bold">
                      {orderData?.refundAmount} Tk
                    </p>
                  }

                  <div className="border-b col-span-2"></div>

                  <p className="text-green-500 font-bold">Received Amount :</p>
                  <div className="relative ml-auto md:w-1/2 md:pl-0 pl-2">
                    <Input
                      name="receivedAmount"
                      type="number"
                      className="pr-6 border-blue-300"
                      onChange={(e: any) => setReceivedAmount(e.target.value)}
                      min={0}
                    />
                    <span className="absolute top-1/2 right-2 -translate-y-1/2">
                      TK
                    </span>
                  </div>
                  <p className="text-red-500 font-bold">Change Amount :</p>
                  <p className="text-red-500 font-bold">
                    {receivedAmount - orderData?.due > 0
                      ? receivedAmount - orderData?.due
                      : 0}{" "}
                    TK
                  </p>
                  <p className="text-orange-500 font-bold">Due Amount :</p>
                  <p className="text-orange-500 font-bold">
                    {orderData?.due - receivedAmount > 0
                      ? orderData?.due - receivedAmount
                      : 0}{" "}
                    TK
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-5 col-span-full 2xl:p-4 p-3 h-full">
          <div className="flex flex-col justify-between h-full">
            <div>
              <h2 className="text-textPrimary font-bold text-lg 2xl:mb-3 mb-2 border-b">
                Patient info
              </h2>
              <div className="w-full overflow-auto">
                <table className="table-auto w-full border-separate border-spacing-1">
                  <tbody>
                    {patientInfoTableData.map((item: any, index: number) => (
                      <tr key={index}>
                        <td className="font-semibold text-textPrimary whitespace-nowrap">
                          {item.label}
                        </td>
                        <td className="font-semibold text-textPrimary sm:px-4 px-2">
                          :
                        </td>
                        <td className="font-medium text-textPrimary sm:w-2/3 w-full border rounded">
                          <span className="py-1 px-2 min-h-[29px] block">
                            {item.value}
                          </span>
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td
                        colSpan={50}
                        className="text-lg font-bold py-4 text-textPrimary"
                      >
                        <h3 className="border-b w-full ">Hospital info</h3>
                      </td>
                    </tr>

                    <tr>
                      <td className="font-semibold text-textPrimary whitespace-nowrap">
                        Hospital
                      </td>
                      <td className="font-semibold text-textPrimary sm:px-4 px-2">:</td>
                      <td className="font-medium text-textPrimary sm:w-2/3 w-full border rounded">
                        <span className="py-1 px-2 min-h-[29px] block">
                          {orderData?.hospital?.name}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold text-textPrimary whitespace-nowrap">
                        Referred By
                      </td>
                      <td className="font-semibold text-textPrimary sm:px-4 px-2">:</td>
                      <td className="font-medium text-textPrimary sm:w-2/3 w-full border rounded">
                        <span className="py-1 px-2 min-h-[29px] block">
                          {orderData?.referredBy}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="py-4 sticky bottom-0 bg-white">
              <div className="relative">
                <div
                  className={
                    orderData && orderData?.due > 0
                      ? ""
                      : "absolute w-full h-full top-0 left-0 z-20 bg-white/85"
                  }
                ></div>
                <Button
                  type="submit"
                  variant="primary"
                  className="col-span-2 justify-center w-full text-lg font-bold"
                  loading={loading}
                >
                  Save & Print
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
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
