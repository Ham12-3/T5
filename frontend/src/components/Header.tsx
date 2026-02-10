import Link from "next/link";

export function Header() {
    return (
        <header className="border-b border-gray-200 bg-white/50 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-950/50 sticky top-0 z-10">
            <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold">
                        T5
                    </div>
                    <span className="text-xl font-semibold tracking-tight text-gray-900 dark:text-white">
                        Study Buddy
                    </span>
                </Link>
            </div>
        </header>
    );
}
