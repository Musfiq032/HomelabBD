'use client'

import { createThana } from "@/api-services/bd/thana/createThana"
import Button from "@/components/ui/button/Button"
import Input from "@/components/ui/form/Input"
import Select from "@/components/ui/form/Select"
import { removeEmptyFields } from "@/lib/removeEmptyFields"
import tagRevalidate from "@/lib/tagRevalidate"
import { IDistrict } from "@/types/bd"
import { useRouter } from "next/navigation"
import { useState, useRef } from "react"

export default function ThanaForm({ data }: { data: IDistrict[] }) {
    const [loading, setLoading] = useState(false)
    const formRef = useRef<HTMLFormElement>(null);

    const router = useRouter()

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);

        const formData = new FormData(event.currentTarget);

        try {
            const payload = {
                district_id: (formData.get("district_id") ?? "") as string,
                name: (formData.get("name") ?? "") as string,
                bn_name: (formData.get("bn_name") ?? "") as string,
            };

            const nonEmptyPayload = removeEmptyFields(payload);
            const result = await createThana(nonEmptyPayload);
            if (result && result.success === true) {
                // Reset the form
                if (formRef.current) {
                    formRef.current.reset();
                }

                await tagRevalidate('thana')
                router.back()
            }
        } finally {
            setLoading(false);
        }
    };

    const districtOptions = data.map(item => {
        return { title: item.name, value: item.id }
    })

    return (
        <div className="border border-gray-200 rounded-lg p-4 shadow">
            <form ref={formRef} onSubmit={handleSubmit} className="grid 2xl:space-y-4 space-y-3">
                <Select
                    options={districtOptions}
                    name="district_id"
                    label="District*"
                />
                <Input type='text' name='name' label='Thana Name*' />
                <Input type='text' name='bn_name' label='BN Name*' />
                <div className="text-right flex items-center justify-end">
                    <Button
                        type="reset"
                        variant="danger"
                        className="mr-2"
                        onClick={() => router.back()}
                    >
                        Back
                    </Button>
                    <Button type='submit' variant='primary' className="px-10" loading={loading}>Create</Button>
                </div>
            </form>
        </div>
    )
}
