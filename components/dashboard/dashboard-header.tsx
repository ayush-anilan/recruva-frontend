
"use client";

import { logoutUser } from "@/lib/auth";
import { CurrentUser } from "@/lib/server/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface DashboardHeaderProps {
    user: CurrentUser;
}

export default function DashboardHeader({
    user,
}: DashboardHeaderProps) {
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [error, setError] = useState("");

    const handleLogout = async () => {
        setIsLoggingOut(true);
        setError("");

        try {
            await logoutUser();
            router.replace("/login");
            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to logout"
            );
            setIsLoggingOut(false);
        }
    };

    return (
        <header className="border-b border-gray-200 bg-white px-6 py-4">
            <div className="mx-auto flex max-w-7xl items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-indigo-600">
                        Recruva
                    </h1>
                    <p className="text-sm text-gray-500">
                        Recruitment Management Platform
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden text-right sm:block">
                        <p className="text-sm font-semibold text-gray-900">
                            {user.firstName} {user.lastName}
                        </p>
                        <p className="text-xs text-gray-500">
                            {user.email}
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
                    >
                        {isLoggingOut ? "Logging out..." : "Logout"}
                    </button>
                </div>
            </div>

            {error && (
                <p className="mt-2 text-right text-sm text-red-600">
                    {error}
                </p>
            )}
        </header>
    );
}
