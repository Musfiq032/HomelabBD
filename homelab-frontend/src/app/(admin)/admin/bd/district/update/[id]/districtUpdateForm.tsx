"use client";

import { updateDistrict } from "@/api-services/bd/distsrict/updateDistrict";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import tagRevalidate from "@/lib/tagRevalidate";
import { IDistrict, IDivision } from "@/types/bd";
import { redirect, useRouter } from "next/navigation";
import { useState, useRef } from "react";

export default function DistrictUpdateForm({ data, divisions }: { data: IDistrict, divisions: IDivision[] }) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const router = useRouter()

  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    const payload = {
      division_id: (formData.get("division_id") ?? "") as string,
      name: (formData.get("name") ?? "") as string,
      bn_name: (formData.get("bn_name") ?? "") as string,
      lat: (formData.get("lat") ?? "") as string,
      long: (formData.get("long") ?? "") as string,
    };

    const nonEmptyPayload = removeEmptyFields(payload);
    const result = await updateDistrict(data.id, nonEmptyPayload);
    if (result && result.success === true) {
      // Reset the form
      if (formRef.current) {
        formRef.current.reset();
      }

      await tagRevalidate("district");
      redirect("/admin/bd/district");
    }
    setLoading(false);
  };

  const divisionOptions = divisions.map(item => {
    return { title: item.name, value: item.id }
  })

  return (
    <div className="border border-gray-200 rounded-lg p-4 shadow">
      <form ref={formRef} action={handleSubmit} className="grid 2xl:space-y-4 space-y-3">
        <Select
          options={divisionOptions}
          name="division_id"
          label="Division*"
          defaultValue={data.division_id}
        />
        <Input type='text' name='name' label='District Name*' defaultValue={data.name} />
        <Input type='text' name='bn_name' label='BN Name*' defaultValue={data.bn_name} />
        <div className="grid grid-cols-2 2xl:space-x-4 space-x-3">
          <Input type='text' name='lat' label='Lat*' defaultValue={data.lat} />
          <Input type='text' name='long' label='Long*' defaultValue={data.long} />
        </div>
       <div className="text-right flex items-center justify-end">
                     <Button
                       type="button"
                       variant="danger"
                       className="mr-2"
                       onClick={() => router.back()}
                     >
                       Back
                     </Button>
                     <Button type="submit" variant="primary" loading={loading} className="px-10">
                       Update
                     </Button>
                   </div>
      </form>
    </div>
  );
}
