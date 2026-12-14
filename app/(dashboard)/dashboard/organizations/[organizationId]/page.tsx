"use client";

import { getMyOrganizations, OrganizationListItem } from "@/lib/organizations";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function organizationWorkspacePage(){
    const params = useParams<{organizationId: string}>();
    const organizationId = params.organizationId;

    const [organization, setOrganization] = useState<OrganizationListItem | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrganization = async () => {
            try {
                const organizations = await getMyOrganizations();

                const selectedOrganization = organizations.find(item => item.organizationId === organizationId);

                if (!selectedOrganization) {
                    setError("Organization not found or you do not have access to it.");
                    return;
                }

                setOrganization(selectedOrganization);
            } catch (err) {
                setError(err instanceof Error ? err.message : "Unable to load organization");
            } finally {
                setIsLoading(false);
            }
        }

        fetchOrganization();
    }, [organizationId]);

    if (isLoading) {
        return (
            <div className="py-10 text-center text-gray-500">
                Loading organization workspace...
            </div>
        )
    }
        if (error || !organization) {
        return (
            <div className="mx-auto max-w-2xl rounded-xl border border-red-200 bg-white p-8 text-center">
                <h2 className="text-xl font-semibold text-gray-900">
                    Unable to open workspace
                </h2>

                <p className="mt-2 text-sm text-red-600">
                    {error || "Organization not found."}
                </p>

                <Link
                    href="/dashboard"
                    className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    Back to organizations
                </Link>
            </div>
        );
    }
        const sections = [
        {
            title: "Jobs",
            description: "Create and manage job openings.",
            icon: "💼",
            href: `/dashboard/organizations/${organizationId}/jobs`,
        },
        {
            title: "Candidates",
            description: "Manage your organization's candidates.",
            icon: "👥",
            href: `/dashboard/organizations/${organizationId}/candidates`,
        },
        {
            title: "Applications",
            description: "Track and manage job applications.",
            icon: "📋",
            href: `/dashboard/organizations/${organizationId}/applications`,
        },
        {
            title: "Interviews",
            description: "Manage interview schedules and rounds.",
            icon: "📅",
        },
    ];

     return (
        <div>
            <Link
                href="/dashboard"
                className="text-sm text-indigo-600 hover:text-indigo-700"
            >
                ← Back to organizations
            </Link>

            <div className="mt-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm text-gray-500">
                            Organization workspace
                        </p>

                        <h1 className="mt-1 text-2xl font-bold text-gray-900">
                            {organization.organizationName}
                        </h1>

                        <p className="mt-2 text-sm text-gray-600">
                            {organization.address}
                        </p>
                    </div>

                    <span className="w-fit rounded-full bg-green-100 px-3 py-1.5 text-xs font-medium text-green-700">
                        {organization.role.replaceAll("_", " ")}
                    </span>
                </div>
            </div>

            <div className="mt-8">
                <h2 className="text-xl font-semibold text-gray-900">
                    Recruitment Management
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Manage your recruitment activities from one place.
                </p>

                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {sections.map((section) => (
                        <Link
                            key={section.title}
                            href={section.href || "#"}
                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"                     >
                            <span className="text-2xl">
                                {section.icon}
                            </span>

                            <h3 className="mt-4 font-semibold text-gray-900">
                                {section.title}
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                {section.description}
                            </p>

                            <p className="mt-4 text-xs font-medium text-indigo-600">
                                Coming soon
                            </p>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}