"use client";

import { useRef } from "react";
import { MessageCircle, Copy } from "lucide-react";
import { FaFacebookMessenger } from "react-icons/fa6";

interface ShareButtonsProps {
    data: string;
    phone?: string; // Optional: recipient phone for WhatsApp
}

export default function ShareButtons({ data, phone }: ShareButtonsProps) {
    const appId = "526056978921668"; // Replace with your Facebook App ID
    const siteUrl = "https://homelabbd.com/"; // Your website URL

    const windowRef = useRef<Window | null>(null);

    const isMobile = /iPhone|iPad|iPod|Android/i.test(
        typeof navigator !== "undefined" ? navigator.userAgent : ""
    );

    // Reuse popup or open new
    const openShareWindow = (url: string) => {
        if (windowRef.current && !windowRef.current.closed) {
            windowRef.current.location.href = url;
            windowRef.current.focus();
        } else {
            windowRef.current = window.open(
                url,
                "ShareWindow",
                "width=800,height=600,noopener,noreferrer"
            );
        }
    };

    // WhatsApp share
    const handleWhatsAppShare = () => {
        let url = "";

        if (phone) {
            // Direct to specific number
            url = isMobile
                ? `https://wa.me/${phone}?text=${encodeURIComponent(data)}`
                : `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(data)}`;
        } else {
            // Default / saved number
            url = isMobile
                ? `https://wa.me/?text=${encodeURIComponent(data)}`
                : `https://web.whatsapp.com/send?text=${encodeURIComponent(data)}`;
        }

        openShareWindow(url);
    };

    // Copy to clipboard
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(data);
            alert("✅ Text copied to clipboard");
        } catch (err) {
            alert("❌ Failed to copy text");
        }
    };

    return (
        <div className="flex gap-2">
            {/* WhatsApp */}
            <button
                type="button"
                onClick={handleWhatsAppShare}
                className="cursor-pointer flex items-center gap-1.5 p-1.5 bg-green-500 text-white rounded-lg shadow hover:bg-green-600"
                title="Share via WhatsApp"
            >
                <MessageCircle size={20} />
            </button>

            {/* Copy */}
            <button
                type="button"
                onClick={handleCopy}
                className="cursor-pointer flex items-center gap-1.5 p-1.5 bg-gray-500 text-white rounded-lg shadow hover:bg-gray-600"
                title="Copy to clipboard"
            >
                <Copy size={20} />
            </button>
        </div>
    );
}
