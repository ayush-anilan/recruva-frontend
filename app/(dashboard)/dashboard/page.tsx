"use client";

import { getMyOrganizations, OrganizationListItem } from "@/lib/organizations";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardPage() {
    const [organizations, setOrganizations] = useState<OrganizationListItem[]>([]);
    const[isLoading, setIsLoading] = useState(true);
    const[error, setError] = useState("");
    const router = useRouter();

    useEffect(() => {
        const fetchOrganizations = async () => {
            try {
                const data = await getMyOrganizations();
                setOrganizations(data);
            } catch (err){
                setError(err instanceof Error ? err.message : "Unable to load organizations");
            } finally {
                setIsLoading(false);
            }
        }

        fetchOrganizations();
    }, [])

     return (
        <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        Your Organizations
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Manage your organizations and recruitment activities.
                    </p>
                </div>

                <Link
                    href="/dashboard/organizations/new"
                    className="rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-indigo-700"
                >
                    + Create Organization
                </Link>
            </div>

            {isLoading && (
                <p className="mt-8 text-sm text-gray-500">
                    Loading organizations...
                </p>
            )}

            {error && (
                <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {!isLoading && !error && organizations.length === 0 && (
                <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
                    <h3 className="text-lg font-semibold text-gray-900">
                        No organizations yet
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                        Create your first organization to get started.
                    </p>
                </div>
            )}

            {!isLoading && !error && organizations.length > 0 && (
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {organizations.map((organization) => (
                        <Link
                            key={organization.organizationId}
                            href={`/dashboard/organizations/${organization.organizationId}`}
                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-100 text-lg font-bold text-indigo-700">
                                    {organization.organizationName
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>

                                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                                    {organization.role.replaceAll("_", " ")}
                                </span>
                            </div>

                            <h3 className="mt-4 text-lg font-semibold text-gray-900">
                                {organization.organizationName}
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                {organization.address}
                            </p>

                            {organization.website && (
                                <a
                                    href={organization.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-2 block truncate text-sm text-indigo-600 hover:underline"
                                >
                                    {organization.website}
                                </a>
                            )}

                            <p className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-400">
                                Organization ID:{" "}
                                {organization.organizationId}
                            </p>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
