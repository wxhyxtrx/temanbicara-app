import React from 'react'

export default function Layouts({ children, className = "" }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={`mx-auto w-full max-w-[1248px] px-5 sm:px-6 ${className}`}>
            {children}
        </div>
    )
}
