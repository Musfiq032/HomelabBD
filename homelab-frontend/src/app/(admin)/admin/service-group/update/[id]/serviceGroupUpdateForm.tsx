"use client";

import { updateServiceGroup } from "@/api-services/service-group/updateServiceGroup";
import Button from "@/components/ui/button/Button";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import tagRevalidate from "@/lib/tagRevalidate";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

export default function ServiceGroupUpdateForm({
  data,
}: {
  data: any;
}) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    try {
      const payload = {
        name: (formData.get("name") ?? "") as string,
        status: (formData.get("status") ?? "") as string,
        type: (formData.get("type") ?? "") as string,
      };

      const result = await updateServiceGroup(data._id!, payload);
      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }

        await tagRevalidate("service-group");
        router.back();
      }
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { title: "active", value: "active" },
    { title: "deactive", value: "deactive" },
  ];


  return (
    <div className="border border-gray-200 rounded-lg p-4 shadow">
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="grid 2xl:space-y-4 space-y-3"
      >
        <div className="grid grid-cols-3 2xl:gap-4 gap-3">
          <Input
            type="text"
            name="name"
            label="Service group name*"
            inlineClassName="xl:col-span-2 col-span-3"
            defaultValue={data?.name && data?.name}
          />
          <Select
            options={statusOptions}
            name="status"
            label="Status"
            defaultValue={data?.status}
            inlineClassName="xl:col-span-1 col-span-3"
          />
          <Select
            name="type"
            required options={[
              { title: 'Service/Test', value: "service" },
              { title: 'Package', value: "package" },
            ]}
            defaultValue={data?.type}
            inlineClassName="col-span-3"
          />
        </div>
        <div className="text-right flex items-center justify-end gap-2">
          <Button type="reset" variant="danger" onClick={() => router.back()}>
            Back
          </Button>
          <Button
            type="submit"
            className="px-10"
            variant="primary"
            loading={loading}
          >
            Update
          </Button>
        </div>
      </form>
    </div>
  );
}
