"use client";

import { createUser } from "@/api-services/auth/createUser";
import Button from "@/components/ui/button/Button";
import Checkbox from "@/components/ui/form/Checkbox";
import Input from "@/components/ui/form/Input";
import Select from "@/components/ui/form/Select";
import Textarea from "@/components/ui/form/Textarea";
import toastError from "@/helpers/toastError";
import { removeEmptyFields } from "@/lib/removeEmptyFields";
import { genderOptions } from "@/lib/selectOptions";
import tagRevalidate from "@/lib/tagRevalidate";
import { IPermission } from "@/types/permission";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

export default function UserForm({
  permissions,
  thanas,
}: {
  permissions: IPermission[];
  thanas: any[];
}) {
  const [loading, setLoading] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [selectedThanas, setSelectedThanas] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement>(null);

  const router = useRouter();

  const handlePermissionChange = (value: string) => {
    // Update the state with the checked values
    setSelectedPermissions((prevValues) => {
      if (prevValues.includes(value)) {
        // If the value is already in the array, remove it
        return prevValues.filter((item) => item !== value);
      } else {
        // If the value is not in the array, add it
        return [...prevValues, value];
      }
    });
  };

  const handleThanaChange = (value: string) => {
    // Update the state with the checked values
    setSelectedThanas((prevValues) => {
      if (prevValues.includes(value)) {
        // If the value is already in the array, remove it
        return prevValues.filter((item) => item !== value);
      } else {
        // If the value is not in the array, add it
        return [...prevValues, value];
      }
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);


    try {
      const password = (formData.get("password") ?? "") as string;
      const confirmPassword = (formData.get("confirmPassword") ?? "") as string;

      if (!(password === confirmPassword)) {
        toastError("Confirmp password does not match");
        setLoading(false);
        return false;
      }

      const payload = {
        name: (formData.get("name") ?? "") as string,
        phone: (formData.get("phone") ?? "") as string,
        gender: (formData.get("gender") ?? "") as string,
        email: (formData.get("email") ?? "") as string,
        role: (formData.get("role") ?? "") as string,
        password: (formData.get("password") ?? "") as string,
        address: (formData.get("address") ?? "") as string,
        DOB: (formData.get("DOB") ?? "") as string,
        permission: selectedPermissions,
        area: selectedThanas
      };

      const nonEmptyPayload = removeEmptyFields(payload);
      nonEmptyPayload.permission = selectedPermissions as never;
      nonEmptyPayload.area = selectedThanas as never;

      const result = await createUser(nonEmptyPayload);

      if (result && result.success === true) {
        // Reset the form
        if (formRef.current) {
          formRef.current.reset();
        }

        await tagRevalidate("user");
        router.back();
      }
    } finally {
      setLoading(false);
    }
  };


  const roleOptions = [
    { title: "Admin", value: "admin" },
    { title: "Account admin", value: "account_admin" },
    { title: "Rent collector", value: "rent_collector" },
    { title: "Doctor", value: "doctor" },
    { title: "Hospital", value: "hospital" },
    { title: "Provider", value: "provider" },
    { title: "Report processor", value: "report_processor" },
    { title: "General user", value: "general_user" },
    { title: "HR admin", value: "hr_admin" },
    { title: "Patient", value: "patient" },
  ];


  return (
    <div className="border border-gray-200 rounded-lg p-4 shadow">
      <h3 className="font-semibold 2xl:text-md text-base text-primary mb-4">
        GENERAL
      </h3>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="grid 2xl:space-y-4 space-y-3"
      >
        <div className="grid xl:grid-cols-3 2xl:gap-4 gap-3">
          <Input type="text" name="phone" label="User Name/Phone*" />
          <Select options={roleOptions} name="role" label="User Role*" />
          <Input type="text" name="name" label="Full Name*" />
          <Input type="text" name="email" label="email*" />
          <Select
            options={genderOptions}
            name="gender"
            label="Gender*"
            className="min-h-[34px]"
            required
          />
          <Input type="date" name="DOB" label="Date of brith" />
        </div>
        <Textarea name="address" label="Address" />
        <h3 className="font-semibold 2xl:text-md text-base text-primary mb-4 pt-4">
          PERMISSION
        </h3>
        <div className="2xl:columns-5 xl:columns-4 columns-2">
          {permissions.map((item) => (
            <Checkbox
              key={item?._id}
              name={item?._id}
              value={item?._id}
              label={item?.name}
              onChange={() => handlePermissionChange(item?.name!)}
            />
          ))}
        </div>
        <h3 className="font-semibold 2xl:text-md text-base text-primary mb-4 pt-4">
          Area
        </h3>
        <div className="2xl:columns-5 xl:columns-4 columns-2">
          {thanas.map((item) => (
            <Checkbox
              key={item?._id}
              name={item?._id}
              value={item?._id}
              label={item?.name}
              onChange={() => handleThanaChange(item?.name!)}
            />
          ))}
        </div>
        <h3 className="font-semibold 2xl:text-md text-base text-primary mb-4 pt-4">
          SECURITY
        </h3>
        <Input type="password" name="password" label="Password*" />
        <Input
          type="password"
          name="confirmPassword"
          label="Confirm Password*"
        />
        <div className="text-right flex items-center justify-end">
          <Button
            type="reset"
            variant="danger"
            className="mr-2"
            onClick={() => router.back()}
          >
            Back
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Create User
          </Button>
        </div>
      </form>
    </div>
  );
}
