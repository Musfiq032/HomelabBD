"use client";

import { toast } from "react-toastify"; // Show error toast with detailed error messages

export default function toastError(message: any) {
  toast.error(message, {
    position: "top-right",
    autoClose: 2000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
  });
}
