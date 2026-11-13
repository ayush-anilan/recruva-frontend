
"use client";

import {
    getOrganizationJobs,
    JobListItem,
    JobStatus,
} from "@/lib/jobs";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function JobsPage() {
    const params = useParams<{ organizationId: string }>();
    const organizationId = params.organizationId;

    const [jobs, setJobs] = useState<JobListItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await getOrganizationJobs(organizationId);
                setJobs(response.jobs);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load jobs"
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchJobs();
    }, [organizationId]);

    const statusStyles: Record<JobStatus, string> = {
        DRAFT: "bg-gray-100 text-gray-700",
        PUBLISHED: "bg-green-100 text-green-700",
        CLOSED: "bg-red-100 text-red-700",
    };

    return (
        <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <Link
                        href={`/dashboard/organizations/${organizationId}`}
                        className="text-sm text-indigo-600 hover:text-indigo-700"
                    >
                        ← Back to workspace
                    </Link>

                    <h1 className="mt-4 text-2xl font-bold text-gray-900">
                        Jobs
                    </h1>

                    <p className="mt-1 text-sm text-gray-600">
                        Manage job openings for this organization.
                    </p>
                </div>

                <Link
                    href={`/dashboard/organizations/${organizationId}/jobs/new`}
                    className="rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-indigo-700"
                >
                    + Create Job
                </Link>
            </div>

            {isLoading && (
                <p className="mt-8 text-sm text-gray-500">
                    Loading jobs...
                </p>
            )}

            {error && (
                <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {!isLoading && !error && jobs.length === 0 && (
                <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
                    <h2 className="text-lg font-semibold text-gray-900">
                        No jobs yet
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Create your first job opening to get started.
                    </p>

                    <Link
                        href={`/dashboard/organizations/${organizationId}/jobs/new`}
                        className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        Create your first job
                    </Link>
                </div>
            )}

            {!isLoading && !error && jobs.length > 0 && (
                <div className="mt-8 space-y-4">
                    {jobs.map((job) => (
    <Link
        key={job.id}
        href={`/dashboard/organizations/${organizationId}/jobs/${job.id}`}
        className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
    >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
                <h2 className="text-lg font-semibold text-gray-900">
                    {job.title}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    {job.category || "Uncategorized"}
                    {" · "}
                    {job.location || "Location not specified"}
                </p>
            </div>

            <span
                className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${statusStyles[job.status]}`}
            >
                {job.status}
            </span>
        </div>

        <p className="mt-4 whitespace-pre-line text-sm text-gray-600">
            {job.description}
        </p>

        <div className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-400">
            Created: {new Date(job.createdAt).toLocaleDateString()}
        </div>
    </Link>
))}
                </div>
            )}
        </div>
    );
}
