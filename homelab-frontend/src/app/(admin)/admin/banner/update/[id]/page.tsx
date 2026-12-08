import { getSingleBanner } from "@/api-services/banner/getSingleBanner";
import React from "react";
import BannerUpdateForm from "./bannerUpdateForm";

export default async function BannerUpdate(
  props: {
    params: Promise<{ id: string }>;
  }
) {
  const params = await props.params;

  const singleBanner = await getSingleBanner(params.id)

  return (
    <div>
      <div className="card mx-auto max-w-5xl">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Update Banner
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <BannerUpdateForm data={singleBanner?.data} />
        </div>
      </div>
    </div>
  );
}
