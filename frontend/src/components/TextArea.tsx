import { cn } from "@/lib/utils";
import React, { TextareaHTMLAttributes } from "react";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    className?: string;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
    ({ className, label, value, ...props }, ref) => {
        const charCount = value ? String(value).length : 0;

        return (
            <div className="flex flex-col gap-2 w-full">
                {label && (
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {label}
                    </label>
                )}
                <textarea
                    className={cn(
                        "flex min-h-[120px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-black ring-offset-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:ring-offset-gray-950 dark:placeholder:text-gray-400 dark:focus-visible:ring-blue-500",
                        className
                    )}
                    ref={ref}
                    value={value}
                    {...props}
                />
                <div className="text-xs text-gray-500 text-right">
                    {new Intl.NumberFormat("en-GB").format(charCount)} characters
                </div>
            </div>
        );
    }
);
TextArea.displayName = "TextArea";
