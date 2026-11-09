
import DashboardHeader from "@/components/dashboard/dashboard-header";
import { getCurrentUser } from "@/lib/server/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <DashboardHeader user={user} />

            <main className="mx-auto max-w-7xl p-6">
                {children}
            </main>
        </div>
    )
}
