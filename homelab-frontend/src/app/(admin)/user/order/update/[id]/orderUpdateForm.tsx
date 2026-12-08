"use client";

import React, { useEffect } from "react";
import { IDistrict, IThana } from "@/types/bd";
import { useRouter } from "next/navigation";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import ReactSelect, { SelectInstance } from "react-select";
import { useRef, useState } from "react";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import {
  genderOptions,
  timeSlotOptions,
} from "@/lib/selectOptions";
import Button from "@/components/ui/button/Button";
import convertStringToNumber from "@/helpers/convertStringToNumber";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import { reactSelectStyles } from "@/styles/reactSelectStyles";
import { updateOrder } from "@/api-services/order/updateOrder";
import { printComponent } from "@/helpers/printUtility";
import { getSingleThanaByName } from "@/api-services/bd/thana/getSingleThanaByName";
import { format } from "date-fns";
import Invoice from "@/components/invoice";
import { getSingleOrderClient } from "@/api-services/order/getSingleOrderClient";

const pageStyle = `
@page {
    size: A5 portrait;
    margin: 0;
  }`;

export default function OrderUpdateForm({
  districts,
  thanas,
  data,
}: {
  districts: IDistrict[];
  thanas: IThana[];
  data: any;
}) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const thanaSelectRef = useRef<SelectInstance | null>(null);
  const districtSelectRef = useRef<SelectInstance | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const printRef = useRef(null);
  const [moneyReceiptData, setMoneyReceiptData] = useState();
  const [patient, setPatient] = useState<any>(data?.patient);
  const [gender, setGender] = useState<any>(data?.patient?.gender);
  const [timeSlot, setTimeSlot] = useState<any>(data?.timeSlot);
  const [thana, setThana] = useState<any>({
    label: data?.patient?.thana,
    value: data?.patient?.thana,
  });
  const [district, setDistrict] = useState<any>({
    label: data?.patient?.district,
    value: data?.patient?.district,
  });
  const [orderData, setOrderData] = useState<any | null>(data);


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


  const handleChangeThana = async (value: any) => {
    if (value) {
      const { data } = await getSingleThanaByName(value?.value);
      setDistrict({
        label: data.district[0]?.name,
        value: data.district[0]?.name,
      });
      setThana(value);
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
        const age = {
          year: (formData.get("year") ?? "") as string,
          month: (formData.get("month") ?? "") as string,
          day: (formData.get("day") ?? "") as string,
        };

        const nonEmptyAge = removeEmptyFields(age);

        const yearAsNumber: number = convertStringToNumber(nonEmptyAge.year);
        const monthAsNumber: number = convertStringToNumber(nonEmptyAge.month);
        const dayAsNumber: number = convertStringToNumber(nonEmptyAge.day);

        const patient = {
          name: (formData.get("name") ?? "") as string,
          age: {
            year: yearAsNumber,
            month: monthAsNumber,
            day: dayAsNumber,
          },
          gender: (formData.get("gender") ?? "") as string,
          contactNo: (formData.get("contactNo") ?? "") as string,
          thana: (formData.get("thana") ?? "") as string,
          district: (formData.get("district") ?? "") as string,
          address: (formData.get("address") ?? "") as string,
          email: (formData.get("email") ?? "") as string,
        };

        const nonEmptyPatient = removeEmptyFields(patient);
        nonEmptyPatient.age = {
          year: yearAsNumber,
          month: monthAsNumber,
          day: dayAsNumber,
        } as never;

        // update code start
        const payload = {
          patient: nonEmptyPatient,
          referredBy: (formData.get("referredBy") ?? "") as string,
          note: (formData.get("note") ?? "") as string,
          sampleCollectionDate: (formData.get("sampleCollectionDate") ?? "") as string,
          timeSlot: (formData.get("timeSlot") ?? "") as string,
          HID: (formData.get("HID") ?? "") as string,
        };

        const nonEmptyPayload = removeEmptyFields(payload);
        nonEmptyPayload.patient = nonEmptyPatient as never;

        const result = await updateOrder(orderData?.ORDERID, nonEmptyPayload);
        // End of update code

        if (result && result.success === true) {
          tagRevalidate("order");
          if (result?.data) {
            setMoneyReceiptData(result?.data);
            await handlePrint(printRef, pageStyle);
            // router.back();
          }
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const districtOptions = districts.map((item) => {
    return { label: item.name, value: item.name };
  });

  const thanaOptions = thanas.map((item) => {
    return { label: item.name, value: item.name };
  });


  return (
    <div className="card xl:h-screen">
      <div className="border-b border-gray-200 2xl:p-4 p-3 flex items-center justify-between">
        <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
          Update <span className="md:inline hidden">Order</span>
        </h2>
        <div className="flex items-center gap-2 justify-end">
          <div className="flex items-center border border-gray-200 rounded-full">
            <input
              type="text"
              placeholder="Search..."
              className="text-base block w-full text-textPrimary placeholder:text-textSecondary py-0.5 px-2 rounded-tl-full rounded-bl-full"
              required
              defaultValue={data?.ORDERID}
              autoFocus
              onChange={(e: any) => handleSearchBill(e.target.value)}
              readOnly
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
                <table className="w-full mt-1">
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
                            key={orderItem?._id}
                          >
                            <td className="py-1 px-2 border-b border-gray-200 w-6">
                              {index + 1}
                            </td>
                            <td
                              className="py-1 px-2 border-b border-gray-200"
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
                    className="text-sm"
                    defaultValue={orderData?.payments[0]?.note || ""}
                    readOnly
                  />
                  <div className="h-px bg-gray-300"></div>
                  <div>
                    <p className="text-textPrimary font-semibold">Payment Method</p>
                    <div className="py-1 px-3 border border-gray-700 rounded">
                      {orderData?.payments[0]?.paymentMethod}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 space-y-1 md:w-2/3 w-full text-right items-center">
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
                    {orderData && orderData?.total} TK
                  </p>
                  <p className="text-textPrimary font-bold">Total Received :</p>
                  <p className="text-textPrimary font-bold">
                    {orderData && orderData?.receivedAmount} TK
                  </p>

                  <p className="text-textPrimary font-bold">Due Amount :</p>
                  <p className="text-textPrimary font-bold">
                    {orderData && orderData?.due} TK
                  </p>

                  {orderData && orderData?.refundAmount > 0 && (
                    <>
                      <div className="border-b col-span-2"></div>
                      <p className="text-blue-600 font-bold">
                        Previous Refunded Amount :
                      </p>
                      <p className="text-blue-600 font-bold">
                        {(orderData?.refundAmount).toFixed()} TK
                      </p>
                    </>
                  )}
                  <div className="border-b col-span-2"></div>
                  <p className="text-blue-600 font-bold">Balance :</p>
                  <p className="text-blue-600 font-bold">
                    {(orderData &&
                      Math.abs(
                        orderData?.receivedAmount - orderData?.refundAmount
                      ).toFixed()) ||
                      0}{" "}
                    TK
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-5 col-span-full 2xl:p-4 p-3 flex flex-col justify-between">
          <div className="space-y-3">

            <div className="grid grid-cols-2 gap-3">
              <Input label="Sample collection date" inlineClassName="w-full" type="date" className="border-gray-700" name="sampleCollectionDate" defaultValue={orderData?.sampleCollectionDate ? format(new Date(orderData?.sampleCollectionDate), 'yyyy-MM-dd') : ''}
              />
              <Select
                options={timeSlotOptions}
                name="timeSlot"
                label="Time Slot"
                className="pl-1"
                value={timeSlot}
                onChange={(e: any) => setTimeSlot(e.target.timeSlot)}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Input type="text" label="Hospital" defaultValue={orderData?.hospital?.name} inlineClassName="col-span-2" readOnly />
              <Input type="text" label="Hospital ID" name="HID" defaultValue={orderData?.HID} />
            </div>

            <hr className="my-4" />

            <div className="grid grid-cols-2 2xl:gap-3 gap-2">
              <Input
                name="name"
                label="Patient Name"
                placeholder="Patient name"
                defaultValue={patient?.name}
                inlineClassName="md:col-span-1 col-span-full"
              />
              <div className="grid grid-cols-3 gap-2 2xl:gap-3 md:col-span-1 col-span-full">
                <div className="grid grid-cols-3 col-span-2">
                  <Input
                    name="year"
                    type="number"
                    placeholder="Year"
                    label="Age"
                    defaultValue={patient?.age?.year}
                  />
                  <Input
                    name="month"
                    type="number"
                    placeholder="Mon"
                    label="."
                    labelClassName="opacity-0"
                    defaultValue={patient?.age?.month}
                  />
                  <Input
                    name="day"
                    type="number"
                    placeholder="Day"
                    label="."
                    labelClassName="opacity-0"
                    defaultValue={patient?.age?.day}
                  />
                </div>
                <Select
                  options={genderOptions}
                  name="gender"
                  label="Gender"
                  className="pl-1"
                  value={gender}
                  onChange={(e: any) => setGender(e.target.value)}
                />
              </div>

            </div>
            <div className="grid md:grid-cols-3 2xl:gap-3 gap-2">
              <Input
                name="contactNo"
                label="Contact Number"
                placeholder="+880"
                defaultValue={patient?.contactNo}
              />
              <label>
                <span className="font-semibold block pb-0.5">
                  Thana/Area
                </span>
                <ReactSelect
                  ref={thanaSelectRef}
                  name="thana"
                  options={thanaOptions}
                  onChange={(value: any) => handleChangeThana(value)}
                  value={thana}
                  styles={reactSelectStyles}
                />
              </label>
              <label>
                <span className="font-semibold block pb-0.5">District</span>
                <ReactSelect
                  ref={districtSelectRef}
                  name="district"
                  options={districtOptions}
                  onChange={(value: any) => setDistrict(value)}
                  value={district}
                  styles={reactSelectStyles}
                />
              </label>
            </div>
            <div className="grid md:grid-cols-2 2xl:gap-3 gap-2">
              <Input
                name="referredBy"
                label="Referred By"
                placeholder="Referred By"
                defaultValue={orderData?.referredBy}
              />
              <Input
                name="email"
                label="Email Address"
                placeholder="Email"
                defaultValue={patient?.email}
              />
            </div>
            <div className="grid md:grid-cols-2 gap-3 2xl:gap-3">
              <Textarea
                label="Address"
                name="address"
                placeholder="eg. House No/Road No."
                defaultValue={patient?.address}
              />
              <Textarea
                label="Note"
                name="note"
                defaultValue={orderData?.note}
              />
            </div>
          </div>
          <div className="py-4 sticky bottom-0 bg-white">
            <Button
              type="submit"
              variant="primary"
              className="col-span-2 justify-center w-full text-lg font-bold sticky bottom-0"
              loading={loading}
            >
              Update & Print
            </Button>
          </div>
        </div>
      </form>
      {isPrinting && (
        <div style={{ display: "none" }}>
          <div ref={printRef}>
            <div className="max-w-[140mm] mx-auto">
              <div
              // className="break-before-page "
              >
                <Invoice
                  data={moneyReceiptData}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
