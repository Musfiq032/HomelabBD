import React from 'react'

export default function Loading() {
    return (
        <div className="fixed inset-0 z-50 bg-white/80 flex items-center justify-center w-full h-full">
            <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-2"></div>
                <span className="text-gray-700 font-medium">Loading...</span>
            </div>
        </div>
    )
}
