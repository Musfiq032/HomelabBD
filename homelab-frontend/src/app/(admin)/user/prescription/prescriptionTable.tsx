"use client";

import Table from "@/components/ui/table/Table";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import tagRevalidate from "@/lib/tagRevalidate";
import { resolvedPrescription } from "@/api-services/prescription/resolvedPrescription";
import Button from "@/components/ui/button/Button";
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import Swal from "sweetalert2";
import { format } from "date-fns";
import { useSocket } from "@/hooks/useSocket";

const pageStyle = `
  @page {
    margin: 20px 0;
  }`;

export default function PrescriptionTable({
    prescriptions,
    totalPages,
    page,
    limit,
}: {
    prescriptions: any[];
    totalPages: number;
    page: any;
    limit: number;
}) {
    const [loading, setLoading] = useState(false);
    const [resolvingId, setResolvingId] = useState<string | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState("");
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const imageRef = useRef<HTMLImageElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

      //  socket to get real time data
      const socket = useSocket();
    
      useEffect(() => {
        if (!socket) return;
    
        // listen for 'prescriptionUploaded' events
        socket.on('prescriptionUploaded', async (newOrder: any) => {
          await tagRevalidate("prescription");
        });
    
        // cleanup listener on unmount
        return () => {
          socket.off('prescriptionUploaded');
        };
      }, [socket]);
      //end of socket
    

    const handleResolved = async (id: string) => {
        // Implement delete logic here
        Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, Resolved it!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    setResolvingId(id);
                    setLoading(true);
                    await resolvedPrescription(id);
                    tagRevalidate('prescription');
                } finally {
                    setLoading(false);
                    setResolvingId(null);
                }
            }
        })

    };

    const openModal = (imageUrl: string) => {
        setSelectedImage(`${process.env.NEXT_PUBLIC_API_URL}/uploads/${imageUrl}`);
        setIsOpen(true);
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    const closeModal = () => {
        setIsOpen(false);
    };

    const zoomIn = () => {
        setScale(prev => Math.min(prev + 0.25, 3));
    };

    const zoomOut = () => {
        setScale(prev => Math.max(prev - 0.25, 0.5));
    };

    const resetZoom = () => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    // Handle wheel event for zooming
    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        const delta = -e.deltaY;
        if (delta > 0) {
            zoomIn();
        } else {
            zoomOut();
        }
    };

    // Mouse drag events
    const handleMouseDown = (e: React.MouseEvent) => {
        if (scale <= 1) return;
        setIsDragging(true);
        setStartPos({
            x: e.clientX - position.x,
            y: e.clientY - position.y
        });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || scale <= 1) return;
        setPosition({
            x: e.clientX - startPos.x,
            y: e.clientY - startPos.y
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    // Touch events for mobile
    const handleTouchStart = (e: React.TouchEvent) => {
        if (scale <= 1) return;
        setIsDragging(true);
        setStartPos({
            x: e.touches[0].clientX - position.x,
            y: e.touches[0].clientY - position.y
        });
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!isDragging || scale <= 1 || e.touches.length !== 1) return;
        e.preventDefault();
        setPosition({
            x: e.touches[0].clientX - startPos.x,
            y: e.touches[0].clientY - startPos.y
        });
    };

    const handleTouchEnd = () => {
        setIsDragging(false);
    };

    // Pinch zoom for touch devices
    const [initialDistance, setInitialDistance] = useState(0);

    const handleTouchStartPinch = (e: React.TouchEvent) => {
        if (e.touches.length === 2) {
            setInitialDistance(Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            ));
        }
    };

    const handleTouchMovePinch = (e: React.TouchEvent) => {
        if (e.touches.length === 2) {
            e.preventDefault();
            const currentDistance = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );

            if (initialDistance > 0) {
                const newScale = scale * (currentDistance / initialDistance);
                setScale(Math.min(Math.max(newScale, 0.5), 3));
            }
            setInitialDistance(currentDistance);
        }
    };

    // Reset position when scale changes
    useEffect(() => {
        if (scale <= 1) {
            setPosition({ x: 0, y: 0 });
        }
    }, [scale]);

    // Inline Badge component
    const Badge = ({ variant = 'default', children, className = '' }: { variant?: 'default' | 'warning' | 'success', children: React.ReactNode, className?: string }) => {
        const baseClasses = "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium";
        const variantClasses = {
            default: "bg-gray-100 text-gray-800",
            warning: "bg-yellow-100 text-yellow-800",
            success: "bg-green-100 text-green-800",
        };

        return (
            <span className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
                {children}
            </span>
        );
    };


    const columns = [
        {
            key: "createdAt",
            label: "Entry",
            render: (row: any) => (
                <div className="text-nowrap text-xs text-gray-500">
                    <p className="text-gray-800">By: {row?.createdBy?.name}</p>
                    {format(new Date(row?.createdAt), 'dd-MMM-yyyy p')}
                </div>
            ),
        },
        {
            key: "name",
            label: "Patient Name",
            render: (row: any) => (
                <div className="max-w-2xs truncate font-medium" title={row?.name}>
                    {row?.name}
                </div>
            ),
        },
        {
            key: "contactNo",
            label: "Contact No",
            customClass: "text-nowrap",
            render: (row: any) => (
                <div className="text-gray-700">
                    {row.contactNo}
                </div>
            )
        },
        {
            key: "imgURL",
            label: "Prescription",
            customClass: "text-center",
            render: (row: any) => (
                <div className="flex justify-center">
                    <button
                        onClick={() => openModal(row?.imgURL)}
                        className="group relative inline-block cursor-pointer"
                    >
                        <Image
                            alt="Prescription"
                            width={60}
                            height={60}
                            src={`${process.env.NEXT_PUBLIC_API_URL}/uploads/${row?.imgURL}`}
                            className="rounded-md border border-gray-200 object-cover transition-all group-hover:border-blue-500 group-hover:shadow-md"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-all">
                            <svg
                                className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                            </svg>
                        </span>
                    </button>
                </div>
            ),
        },
        {
            key: "status",
            label: "Status",
            customClass: "text-center",
            render: (row: any) => (
                <div className="flex justify-center">
                    <Badge
                        variant={row?.status === 'pending' ? 'warning' : 'success'}
                        className="px-3 py-1 text-xs font-medium"
                    >
                        {row?.status?.toUpperCase()}
                    </Badge>
                </div>
            ),
        },
        {
            key: "action",
            label: "Action",
            customClass: "text-center",
            render: (row: any) => (
                <div className="flex justify-center text-nowrap">
                    {row?.status === 'pending' ? (
                        <Button
                            variant="danger"
                            loading={loading && resolvingId === row._id}
                            onClick={() => handleResolved(row._id)}
                            className="px-3 py-1.5 text-xs font-medium rounded-md shadow-sm hover:shadow-md transition-shadow"
                            size="sm"
                        >
                            Mark as Resolved
                        </Button>
                    ) : (
                        <div className="text-center text-xs">
                            <p className="font-medium text-gray-800">{row?.resolvedBy?.name}</p>
                            <p className="text-gray-500">
                                {new Date(row?.updatedAt).toLocaleDateString()} at{' '}
                                {new Date(row?.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        </div>
                    )}
                </div>
            ),
        },
    ];

    return (
        <div className="max-w-screen-xl mx-auto">
            <div className="px-4 pb-6 w-full card">
                <Table
                    title="Prescriptions"
                    caption={
                        <div className="hidden print:block print:pb-2">
                            <div className="text-center border-b border-gray-300">
                                <h1 className="text-xl font-bold text-black">
                                    {process.env.NEXT_PUBLIC_APP_NAME || "Homelab BD"}
                                </h1>
                                <h2 className="text-lg font-semibold text-gray-700">
                                    Upload prescription
                                </h2>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <div className="text-sm text-gray-700">
                                    Printed on: {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
                                </div>
                                <div className="text-sm font-medium text-red-500">
                                    Sheet {page} of {Math.ceil(totalPages / limit)}
                                </div>
                            </div>
                        </div>
                    }
                    columns={columns}
                    data={prescriptions}
                    uniqueKey="_id"
                    customThClass="bg-gray-100 text-gray-700 font-semibold"
                    customTdClass="print:text-sm py-2 print:py-0.5"
                    customTfClass="text-right"
                    responsive
                    searchServer
                    searchPlaceholder={"Search by name"}
                    pagination
                    pageStyle={pageStyle}
                    totalPages={totalPages}
                    limit={limit}
                    copyableColumns={["contactNo"]}
                    filterColumns
                    print
                    tableStriped
                    tableHover
                    backBtn={true}
                    tableHeightClass="2xl:h-[calc(100vh-185px)] h-[calc(100vh-160px)]"
                />
            </div>

            {/* Image Modal */}
            <Transition appear show={isOpen} as={Fragment}>
                <Dialog as="div" className="relative z-[991]" onClose={closeModal}>
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-black/75" />
                    </Transition.Child>

                    <div className="fixed inset-0 overflow-y-auto">
                        <div className="flex min-h-full items-center justify-center p-4 text-center">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 scale-95"
                                enterTo="opacity-100 scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 scale-100"
                                leaveTo="opacity-0 scale-95"
                            >
                                <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                                    <div
                                        ref={containerRef}
                                        className="relative h-[80vh] overflow-hidden"
                                        onWheel={handleWheel}
                                        onMouseDown={handleMouseDown}
                                        onMouseMove={handleMouseMove}
                                        onMouseUp={handleMouseUp}
                                        onMouseLeave={handleMouseUp}
                                        onTouchStart={handleTouchStartPinch}
                                        onTouchMove={handleTouchMovePinch}
                                        onTouchEnd={handleTouchEnd}
                                    >
                                        <div
                                            className="absolute inset-0 flex items-center justify-center"
                                            style={{
                                                cursor: isDragging ? 'grabbing' : scale > 1 ? 'grab' : 'default',
                                                transform: `translate(${position.x}px, ${position.y}px)`
                                            }}
                                        >
                                            <img
                                                ref={imageRef}
                                                src={selectedImage}
                                                alt="Prescription"
                                                className="max-w-full max-h-full object-contain select-none"
                                                style={{ transform: `scale(${scale})` }}
                                                onMouseDown={handleMouseDown}
                                                onTouchStart={handleTouchStart}
                                                onTouchMove={handleTouchMove}
                                                onTouchEnd={handleTouchEnd}
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={zoomIn}
                                            className="inline-flex justify-center rounded-md border border-transparent bg-blue-100 px-4 py-2 text-sm font-medium text-blue-900 hover:bg-blue-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                                        >
                                            Zoom In (+)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={zoomOut}
                                            className="inline-flex justify-center rounded-md border border-transparent bg-blue-100 px-4 py-2 text-sm font-medium text-blue-900 hover:bg-blue-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                                        >
                                            Zoom Out (-)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={resetZoom}
                                            className="inline-flex justify-center rounded-md border border-transparent bg-blue-100 px-4 py-2 text-sm font-medium text-blue-900 hover:bg-blue-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                                        >
                                            Reset Zoom
                                        </button>
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            className="inline-flex justify-center rounded-md border border-transparent bg-red-100 px-4 py-2 text-sm font-medium text-red-900 hover:bg-red-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                                        >
                                            Close
                                        </button>
                                    </div>
                                    <div className="text-center mt-2 text-sm text-gray-500">
                                        {scale > 1 ? "Drag to move image" : "Scroll or pinch to zoom"}
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </Dialog>
            </Transition>
        </div>
    );
}