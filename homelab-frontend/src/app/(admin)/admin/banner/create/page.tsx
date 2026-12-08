import React from "react";
import BannerForm from "./bannerForm";

export default async function CreateBanner() {
  return (
    <div>
      <div className="card mx-auto max-w-5xl">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Create Banner
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <BannerForm />
        </div>
      </div>
    </div>
  );
}
