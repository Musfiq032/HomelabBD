"use client";

import { updateService } from "@/api-services/service/updateService";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import Table from "@/components/ui/table/Table";
import convertStringToNumber from "@/helpers/convertStringToNumber";
import toastError from "@/helpers/toastError";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import { IService } from "@/types/service";
import { IServiceDivision } from "@/types/service-division";
import { IServiceGroup } from "@/types/service-group";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

export default function ServiceUpdateForm({
  data,
  serviceDivisions,
  serviceGroups,
  hospitals = []
}: {
  data: IService;
  serviceDivisions: IServiceDivision[];
  serviceGroups: IServiceGroup[];
  hospitals: any[];
}) {
  const [loading, setLoading] = useState(false);
  const [priceVariant, setPriceVariant] = useState<any>(data?.priceVariant || []);
  const formRef = useRef<HTMLFormElement>(null);
  const priceVariantformRef = useRef<HTMLFormElement>(null);

  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const B2B = formData.get("B2B") as string;
      const price = formData.get("price") as string;
      const servicePeriod = formData.get("servicePeriod") as string;

      const B2BAsNumber: number = convertStringToNumber(B2B);
      const priceAsNumber: number = convertStringToNumber(price);
      const servicePeriodAsNumber: number = convertStringToNumber(servicePeriod);

      const payload = {
        name: formData.get("name") as string,
        status: formData.get("status") as string,
        price: priceAsNumber,
        B2B: B2BAsNumber,
        sampleType: formData.get("sampleType") as string,
        servicePeriod: servicePeriodAsNumber,
        serviceDivision: formData.get("serviceDivision") as string,
        serviceGroup: formData.get("serviceGroup") as string,
        description: formData.get("description") as string,
        priceVariant: priceVariant
      };

      const nonEmptyPayload = removeEmptyFields(payload);

      const result = await updateService(data._id!, nonEmptyPayload);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }

        await tagRevalidate("service");
        router.back()
      }
    } finally {
      setLoading(false);
    }
  };

  // set the price variant for each hospital
  const handleSubmitPrice = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const price = formData.get("price") as string;
      const B2B = formData.get("B2B") as string;
      const agent = formData.get("agent") as string;
      const discount = formData.get("discount") as string;
      const hospitalCode = formData.get("hospitalCode") as string;

      if (!(price || hospitalCode) || price === '' || hospitalCode === '') {
        toastError('Invalid hospital or price')
        return false;
      }

      const filteredHospital = hospitals.filter((item: any) => item?.code === hospitalCode)

      const priceAsNumber: number = convertStringToNumber(price);
      const B2BAsNumber: number = convertStringToNumber(B2B);
      const agentAsNumber: number = convertStringToNumber(agent);
      const discountAsNumber: number = convertStringToNumber(discount);

      if (!(priceAsNumber >= 0 || B2BAsNumber >= 0 || agentAsNumber >= 0 || discountAsNumber)) {
        toastError('Price invalid')
        return false;
      }

      const newVariant = {
        hospital: filteredHospital[0]?.name, //hospital name
        code: filteredHospital[0]?.code, //hospital code
        price: priceAsNumber, //price to show in B2C
        B2B: B2BAsNumber, //B2B price
        agent: agentAsNumber, //agnet price
        discount: discountAsNumber, //discount percent
        // sampleType: formData.get("sampleType") as string
      };

      const nonEmptynewVariant = removeEmptyFields(newVariant);

      const isExists = priceVariant.filter((item: any) => item?.code === nonEmptynewVariant?.code)

      if (isExists && isExists?.length > 0) {
        toastError('Price already added for this hospital')
        return false;
      }

      setPriceVariant((prev: any) => [...prev, newVariant]);

      if (priceVariantformRef.current) {
        priceVariantformRef.current.reset()
      }

    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { title: "active", value: "active" },
    { title: "deactive", value: "deactive" },
  ];

  const divisionOptions = serviceDivisions.map((item) => {
    return { title: item.name, value: item._id };
  });

  const groupOptions = serviceGroups.map((item) => {
    return { title: item.name, value: item._id };
  });

  const hospitalOptions = hospitals.map((item) => {
    return { title: `${item?.name}(${item?.code})`, value: item?.code };
  });

  const handleDeletePriceVariant = (rowKey: any) => {
    const newVariant = priceVariant.filter((item: any) => item?.code !== rowKey)
    setPriceVariant(newVariant)
  };

  const columns = [
    { key: "hospital", label: "Name" },
    { key: "code", label: "Code" },
    { key: "price", label: "Price" },
    { key: "B2B", label: "B2B" },
    { key: "agent", label: "Agent" },
    {
      key: "discount", label: "Discount", render: (row: any) => {
        return <div>{row?.discount}%</div>
      }
    },
  ]

  return (
    <div className="border border-gray-200 rounded-lg p-4 pb-16 shadow relative">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="grid 2xl:space-y-4 space-y-3"
      >
        <div className="grid grid-cols-3 2xl:space-x-4 space-x-3">
          <div className="col-span-2">
            <Input
              type="text"
              name="name"
              label="Service Name*"
              defaultValue={data?.name}
            />
          </div>
          <Select
            options={statusOptions}
            name="status"
            label="Status"
            defaultValue={data?.status}
          />
        </div>
        <div className="grid grid-cols-4 2xl:gap-4 gap-3">
          <Input
            type="number"
            name="price"
            label="Price*"
            defaultValue={data?.price}
            inlineClassName="md:col-span-1 col-span-2"
          />
          <Input
            type="number"
            name="servicePeriod"
            label="Service Period*"
            defaultValue={data?.servicePeriod}
            inlineClassName="md:col-span-1 col-span-2"
          />
          <Input
            type="text"
            name="sampleType"
            label="Sample Type"
            defaultValue={data?.sampleType}
            inlineClassName="md:col-span-2 col-span-full"
          />
        </div>
        <div className="grid grid-cols-2 2xl:gap-4 gap-3">
          <Select
            options={divisionOptions}
            name="serviceDivision"
            label="Service Division*"
            defaultValue={
              typeof data.serviceDivision === "object"
                ? data.serviceDivision?._id
                : data.serviceDivision
            }
          />
          <Select
            options={groupOptions}
            name="serviceGroup"
            label="Service Group*"
            defaultValue={
              typeof data.serviceGroup === "object"
                ? data.serviceGroup?._id
                : data.serviceGroup
            }
          />
        </div>
        <Textarea name="description" label="Description" defaultValue={data?.description} />
        <div className="text-right flex items-center justify-end absolute bottom-0 right-4 pb-3">
          <Button type="button" variant="danger" className="mr-2" onClick={() => router.back()}>
            Back
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Update service
          </Button>
        </div>
      </form>
      <div>
        <form ref={priceVariantformRef} onSubmit={handleSubmitPrice} className="mt-4">
          <fieldset className="border border-primary rounded p-3 w-full block">
            <legend className="font-medium">Price Variant</legend>
            <div className="grid grid-cols-8 2xl:gap-4 gap-3 mb-2 border-b pb-2">
              <Select
                options={hospitalOptions}
                name="hospitalCode"
                label="Hospital*"
                inline
                inlineClassName="lg:col-span-3 col-span-8"
                className="lg:h-full"
              />
              <Input
                type="number"
                name="price"
                label="Price*"
                inline
                placeholder="B2C price"
                className="lg:h-full"
                inlineClassName="lg:col-span-1 col-span-4"
              />
              <Input
                type="number"
                name="B2B"
                label="B2B*"
                inline
                placeholder="B2B price"
                className="lg:h-full"
                inlineClassName="lg:col-span-1 col-span-4"
              />
              <Input
                type="number"
                name="agent"
                label="Agent*"
                inline
                placeholder="agent price"
                className="lg:h-full"
                inlineClassName="lg:col-span-1 col-span-4"
                defaultValue={0}
              />
              <Input
                type="number"
                name="discount"
                label="Disc%*"
                inline
                placeholder="Discount %"
                className="lg:h-full"
                inlineClassName="lg:col-span-1 col-span-4"
                defaultValue={0}
              />
              <Button type="submit" variant="primary-light" loading={loading} className="whitespace-nowrap justify-center lg:col-span-1 col-span-8">
                Add price
              </Button>
            </div>
            {/* Table component */}
            <Table
              columns={columns}
              data={priceVariant}
              uniqueKey="code"
              customTdClass="py-0.5 text-sm leading-tight"
              customThClass="bg-gray-200"
              onDelete={handleDeletePriceVariant}
              action={true}
              customActionClass="bg-transparent"
              responsive
              serialized
              tableStriped
              tableHover
            />
          </fieldset>
        </form>
      </div>
    </div>
  );
}
