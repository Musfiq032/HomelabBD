'use client'

import { createBanner } from "@/api-services/banner/createBanner"
import Button from "@/components/ui/button/Button"
import Input from "@/components/ui/form/Input"
import Select from "@/components/ui/form/Select"
import Textarea from "@/components/ui/form/Textarea"
import tagRevalidate from "@/lib/tagRevalidate"
import { useRouter } from "next/navigation"
import { useState, useRef } from "react"

export default function BannerForm() {
    const [loading, setLoading] = useState(false)
    const formRef = useRef<HTMLFormElement>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const router = useRouter()

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Preview the image
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);

        const formData = new FormData(event.currentTarget);

        try {
            const formDatas = new FormData();
            formData.forEach((value, key) => {
                if (value instanceof File) {
                    if (value.size > 0) {
                        formDatas.append(key, value);
                    }
                } else if (value.trim()) {
                    formDatas.append(key, value);
                }
            });

            const result = await createBanner(formDatas);
            if (result && result.success === true) {
                // Reset the form
                if (formRef.current) {
                    formRef.current.reset();
                }
                await tagRevalidate("banner");
                router.back();
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="border border-gray-200 rounded-lg p-6 shadow-lg bg-white">
            <form ref={formRef} onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
                {/* Image Upload Section */}
                <div className="col-span-1 flex flex-col items-center">
                    <label
                        htmlFor="banner"
                        className="block text-sm font-medium text-gray-700 mb-2"
                    >
                        Banner/Hero Image
                    </label>
                    <div className="w-full h-48 bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden">
                        {imagePreview ? (
                            <img
                                src={imagePreview}
                                alt="Banner Preview"
                                className="object-cover w-full h-full"
                            />
                        ) : (
                            <span className="text-gray-400 text-sm">No Image</span>
                        )}
                    </div>
                    <input
                        type="file"
                        id="banner"
                        name="banner"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="mt-4 text-sm text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                </div>

                {/* Form Fields */}
                <div className="col-span-1 flex flex-col gap-4">
                    <Input type="text" name="title" label="Banner/Hero Title*" required />
                    <Input type="text" name="link" label="Link" />
                    <Select name="target" label="Target" options={
                        [
                            { value: "", title: "--Select One--" },
                            { value: "_self", title: "Open in same tab" },
                            { value: "_blank", title: "Open in new tab" }
                        ]
                    }>
                    </Select>
                    <Textarea name="description" label="Description" />

                    <div className="mt-4 flex items-center gap-4 justify-end">
                        <Button type="button" variant="danger" onClick={() => router.back()}>
                            Back
                        </Button>
                        <Button type="submit" variant="primary" className="px-8" loading={loading}>
                            Create
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
}
