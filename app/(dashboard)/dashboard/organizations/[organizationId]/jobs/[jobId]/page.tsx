
"use client";

import { getJobById, JobListItem, JobStatus, updateJobStatus } from "@/lib/jobs";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function JobDetailsPage() {
    const params = useParams<{
        organizationId: string;
        jobId: string;
    }>();

    const { organizationId, jobId } = params;

    const [job, setJob] = useState<JobListItem | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [statusError, setStatusError] = useState("");

    useEffect(() => {
        const fetchJob = async () => {
            try {
                setIsLoading(true);
                setError("");

                const response = await getJobById(
                    organizationId,
                    jobId
                );

                setJob(response);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load job details"
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchJob();
    }, [organizationId, jobId]);

    const handleStatusUpdate = async (newStatus: JobStatus) => {
        const action = newStatus === "PUBLISHED" ? "publish" : "close";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this job?`
        );

        if (!confirmed) {
            return;
        }


        try {
            setIsUpdatingStatus(true);
            setStatusError("");

            await updateJobStatus(organizationId, jobId, newStatus);

            const updatedJob = await getJobById(organizationId, jobId);
            setJob(updatedJob);
        } catch (error) {
            setStatusError(
                error instanceof Error
                    ? error.message
                    : "Unable to update job status"
            );
        } finally {
            setIsUpdatingStatus(false);
        }
    }

    const statusStyles: Record<JobStatus, string> = {
        DRAFT: "bg-gray-100 text-gray-700",
        PUBLISHED: "bg-green-100 text-green-700",
        CLOSED: "bg-red-100 text-red-700",
    };

    const formatDate = (date: string | null) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleString();
    };

    if (isLoading) {
        return (
            <div className="py-12 text-center text-sm text-gray-500">
                Loading job details...
            </div>
        );
    }

    if (error || !job) {
        return (
            <div className="mx-auto mt-10 max-w-xl rounded-xl border border-red-200 bg-white p-8 text-center">
                <h2 className="text-lg font-semibold text-gray-900">
                    Unable to load job
                </h2>

                <p className="mt-2 text-sm text-red-600">
                    {error || "Job not found"}
                </p>

                <Link
                    href={`/dashboard/organizations/${organizationId}/jobs`}
                    className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    Back to jobs
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl">
            <Link
                href={`/dashboard/organizations/${organizationId}/jobs`}
                className="text-sm text-indigo-600 hover:text-indigo-700"
            >
                ← Back to jobs
            </Link>

            <div className="mt-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {job.title}
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            {job.category || "Uncategorized"}
                            {" · "}
                            {job.location || "Location not specified"}
                        </p>
                    </div>
                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                        <span
                            className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${statusStyles[job.status]}`}
                        >
                            {job.status}
                        </span>

                        {job.status !== "CLOSED" && (
                            <Link
                                href={`/dashboard/organizations/${organizationId}/jobs/${jobId}/edit`}
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                            >
                                Edit Job
                            </Link>
                        )}

                        {job.status === "DRAFT" && (
                            <button
                                onClick={() => handleStatusUpdate("PUBLISHED")}
                                disabled={isUpdatingStatus}
                                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                            >
                                {isUpdatingStatus ? "Updating..." : "Publish Job"}
                            </button>
                        )}

                        {(job.status === "DRAFT" || job.status === "PUBLISHED") && (
                            <button
                                onClick={() => handleStatusUpdate("CLOSED")}
                                disabled={isUpdatingStatus}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {isUpdatingStatus ? "Updating..." : "Close Job"}
                            </button>
                        )}
                    </div>

                    {statusError && (
                        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {statusError}
                        </p>
                    )}

                </div>

                <div className="mt-8 border-t border-gray-100 pt-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Job Description
                    </h2>

                    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                        {job.description}
                    </p>
                </div>

                <div className="mt-8 border-t border-gray-100 pt-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Job Information
                    </h2>

                    <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                            <p className="text-xs text-gray-500">
                                Job Category
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {job.category || "Not specified"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Location
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {job.location || "Not specified"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Created At
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {formatDate(job.createdAt)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Last Updated
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {formatDate(job.updatedAt)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Published At
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {formatDate(job.postedAt)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Job ID
                            </p>
                            <p className="mt-1 break-all text-sm font-medium text-gray-900">
                                {job.id}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
