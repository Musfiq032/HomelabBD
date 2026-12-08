'use client'

import { createDivision } from "@/api-services/bd/division/createDivision"
import Button from "@/components/ui/button/Button"
import Input from "@/components/ui/form/Input"
import { removeEmptyFields } from "@/lib/removeEmptyFields"
import tagRevalidate from "@/lib/tagRevalidate"
import { redirect, useRouter } from "next/navigation"
import { useState, useRef } from "react"

export default function DivisionForm() {
    const [loading, setLoading] = useState(false)
    const formRef = useRef<HTMLFormElement>(null);



    const router = useRouter();
  
    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setLoading(true);

      const formData = new FormData(event.currentTarget);
      try{          
                  const payload = {
                      name: (formData.get("name") ?? "") as string,
                      bn_name: (formData.get("bn_name") ?? "") as string,
                      lat: (formData.get("lat") ?? "") as string,
                      long: (formData.get("long") ?? "") as string,
                  };
          
                  const nonEmptyPayload = removeEmptyFields(payload);
                  const result = await createDivision(nonEmptyPayload);
                  if (result && result.success === true) {
                      // Reset the form
                      if (formRef.current) {
                          formRef.current.reset();
                      }
          
                      await tagRevalidate('division')
                      redirect('/admin/bd/division')
                  }

      }finally{
          setLoading(false);
      }
  
    };

    return (
        <div className="border border-gray-200 rounded-lg p-4 shadow">
            <form ref={formRef} onSubmit={handleSubmit} className="grid 2xl:space-y-4 space-y-3">
                <Input type='text' name='name' label='Division Name*' />
                <Input type='text' name='bn_name' label='BN Name*' />
                <div className="grid grid-cols-2 2xl:space-x-4 space-x-3">
                    <Input type='text' name='lat' label='Lat*' />
                    <Input type='text' name='long' label='Long*' />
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
                       Create
                     </Button>
                   </div>
            </form>
        </div>
    )
}
