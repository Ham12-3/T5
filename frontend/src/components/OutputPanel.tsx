"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";

interface OutputPanelProps {
    label: string;
    content: string;
    className?: string;
    placeholder?: string;
}

export function OutputPanel({
    label,
    content,
    className,
    placeholder = "Result will appear here...",
}: OutputPanelProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (!content) return;
        try {
            await navigator.clipboard.writeText(content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy text: ", err);
        }
    };

    return (
        <div className={cn("flex flex-col gap-2 w-full", className)}>
            <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {label}
                </label>
                {content && (
                    <button
                        onClick={handleCopy}
                        className="text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                        type="button"
                    >
                        {copied ? "Copied!" : "Copy to Clipboard"}
                    </button>
                )}
            </div>
            <div
                className={cn(
                    "min-h-[150px] w-full rounded-md border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 overflow-y-auto whitespace-pre-wrap dark:border-gray-800 dark:bg-gray-900 dark:text-gray-100",
                    !content && "text-gray-400 italic flex items-center justify-center"
                )}
            >
                {content || placeholder}
            </div>
        </div>
    );
}
