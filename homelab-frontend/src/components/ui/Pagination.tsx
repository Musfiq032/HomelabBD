"use client";

import { ArrowBigLeft, ArrowBigRight } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React, { useTransition } from 'react'

export default function Pagination({
    total,
    limit,
    totalPages,
    baseLimit,
    onPendingChange, // <-- callback from parent
}: {
    total: any,
    limit: any,
    totalPages: any,
    baseLimit: number; // 👈 add this
    onPendingChange?: (pending: boolean) => void; // optional prop
}) {

    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();

    // loading implement
    const [isPending, startTransition] = useTransition();

    // Notify parent about pending state
    React.useEffect(() => {
        onPendingChange?.(isPending);
    }, [isPending, onPendingChange]);

    // pagination logic
    const currentPage = parseInt(searchParams.get("page") || "1", 10);

    const handlePageChange = (page: number) => {
        const params = new URLSearchParams(searchParams);
        params.set("page", page.toString());
        params.set("limit", limit.toString());

        startTransition(() => {
            replace(`${pathname}?${params.toString()}`);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    };

    const limitOptions = [baseLimit, baseLimit * 3, baseLimit * 5];

    return (
        <div className="flex gap-4 items-center md:justify-between justify-center">

            {/* Limit Selector */}
            <div className="md:flex items-center gap-2 hidden">
                <label htmlFor="limit" className="text-sm text-gray-700">
                    Show:
                </label>
                <select
                    id="limit"
                    value={limit}
                    onChange={(e) => {
                        const newLimit = e.target.value;
                        const params = new URLSearchParams(searchParams);
                        params.set("limit", newLimit);
                        params.set("page", "1");
                        startTransition(() => {
                            replace(`${pathname}?${params.toString()}`);
                        });
                    }}
                    className="text-sm border border-gray-300 rounded px-2 py-1"
                >
                    {limitOptions.map((opt) => (
                        <option key={opt} value={opt}>
                            {opt}
                        </option>
                    ))}
                </select>
            </div>

            {/* Showing Info */}
            {total > 0 && (
                <div className="text-sm text-gray-600 md:block hidden">
                    Showing{' '}
                    <span className="font-medium">{(currentPage - 1) * limit + 1}</span> to{' '}
                    <span className="font-medium">{Math.min(currentPage * limit, total)}</span> of{' '}
                    <span className="font-medium">{total}</span> items
                </div>
            )}

            {/* Pagination Buttons */}
            {totalPages > 1 && (
                <div className="flex justify-center sm:justify-end">
                    <nav className="flex items-center flex-wrap gap-1.5">
                        {/* Previous Button */}
                        <button
                            disabled={currentPage === 1}
                            onClick={() => handlePageChange(currentPage - 1)}
                            className={`px-3 py-1 rounded-lg border text-sm  ${currentPage === 1
                                ? 'border-gray-200 text-gray-400 '
                                : 'border-gray-300 text-gray-700 hover:bg-gray-100 cursor-pointer'
                                }`}
                        >
                            <span className="md:inline hidden">Previous</span>
                            <ArrowBigLeft className="w-4 h-4 inline md:hidden" />
                        </button>

                        {/* Page Buttons with Ellipsis */}
                        {Array.from({ length: totalPages }, (_, index) => index + 1)
                            .filter(
                                pageNum =>
                                    pageNum === 1 ||
                                    pageNum === totalPages ||
                                    Math.abs(pageNum - currentPage) <= 1
                            )
                            .reduce((acc: number[], pageNum, index, array) => {
                                if (index > 0 && pageNum - array[index - 1] > 1) {
                                    acc.push(-1); // -1 means ellipsis
                                }
                                acc.push(pageNum);
                                return acc;
                            }, [])
                            .map((pageNum, idx) =>
                                pageNum === -1 ? (
                                    <span key={`ellipsis-${idx}`} className="px-0 text-sm text-gray-500">
                                        ...
                                    </span>
                                ) : (
                                    <button
                                        key={pageNum}
                                        disabled={currentPage === pageNum}
                                        onClick={() => handlePageChange(pageNum)}
                                        className={`px-3 py-1 rounded-lg text-sm ${currentPage === pageNum
                                            ? 'bg-primary text-white '
                                            : 'border border-gray-300 text-gray-700 hover:bg-gray-100 cursor-pointer'
                                            }`}
                                    >
                                        {pageNum}
                                    </button>
                                )
                            )}

                        {/* Next Button */}
                        <button
                            disabled={currentPage === totalPages}
                            onClick={() => handlePageChange(currentPage + 1)}
                            className={`px-3 py-1 rounded-lg border text-sm  ${currentPage === totalPages
                                ? 'border-gray-200 text-gray-400'
                                : 'border-gray-300 text-gray-700 hover:bg-gray-100 cursor-pointer'
                                }`}
                        >
                            <span className="md:inline hidden">Next</span>
                            <ArrowBigRight className="w-4 h-4 inline md:hidden" />

                        </button>
                    </nav>
                </div>
            )}
        </div>
    )
}
