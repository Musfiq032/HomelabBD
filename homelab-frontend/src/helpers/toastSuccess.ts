"use client";

import { toast } from "react-toastify"; // Show error toast with detailed error messages

export default function toastSuccess(message: any) {
  toast.success(message, {
    position: "bottom-right",
    autoClose: 2000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
  });
}
