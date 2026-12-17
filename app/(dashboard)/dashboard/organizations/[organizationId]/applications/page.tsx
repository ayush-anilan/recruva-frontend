
"use client";

import ApplicationKanbanBoard from "@/components/applications/ApplicationKanbanBoard";
import {
    getOrganizationApplications,
    ApplicationListItem,
    ApplicationStatus,
} from "@/lib/applications";
import { getOrganizationJobs, JobListItem } from "@/lib/jobs";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const statusStyles: Record<string, string> = {
    APPLIED: "bg-blue-100 text-blue-700",
    SCREENING: "bg-yellow-100 text-yellow-700",
    SHORTLISTED: "bg-purple-100 text-purple-700",
    INTERVIEW: "bg-indigo-100 text-indigo-700",
    OFFER: "bg-emerald-100 text-emerald-700",
    HIRED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
};

const statuses: ApplicationStatus[] = [
    "APPLIED",
    "SCREENING",
    "SHORTLISTED",
    "INTERVIEW",
    "OFFER",
    "HIRED",
    "REJECTED",
];

export default function ApplicationsPage() {
    const params = useParams<{ organizationId: string }>();
    const organizationId = params.organizationId;

    const [applications, setApplications] = useState<ApplicationListItem[]>([]);
    const [jobs, setJobs] = useState<JobListItem[]>([]);
    const [viewMode, setViewMode] = useState<"list" | "kanban">("list");

    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingJobs, setIsLoadingJobs] = useState(true);
    const [error, setError] = useState("");
    const [jobsError, setJobsError] = useState("");

    // Filters
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [selectedStatus, setSelectedStatus] =
        useState<ApplicationStatus | "">("");
    const [selectedJob, setSelectedJob] = useState("");

    // Pagination
    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [totalElements, setTotalElements] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [hasNext, setHasNext] = useState(false);
    const [hasPrevious, setHasPrevious] = useState(false);

    // Load jobs for the job filter
    useEffect(() => {
        let isActive = true;

        async function fetchJobs() {
            try {
                setIsLoadingJobs(true);
                setJobsError("");

                const response = await getOrganizationJobs(organizationId);

                if (isActive) {
                    setJobs(response.jobs);
                }
            } catch (err) {
                if (isActive) {
                    setJobsError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load jobs"
                    );
                }
            } finally {
                if (isActive) {
                    setIsLoadingJobs(false);
                }
            }
        }

        fetchJobs();

        return () => {
            isActive = false;
        };
    }, [organizationId]);

    // Debounce search input
    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 350);

        return () => clearTimeout(timeout);
    }, [search]);

    // Fetch applications whenever filters or pagination change
    useEffect(() => {
        let isActive = true;

        async function fetchApplications() {
            try {
                setIsLoading(true);
                setError("");

                const response = await getOrganizationApplications(
                    organizationId,
                    {
                        page: currentPage,
                        size: pageSize,
                        search: debouncedSearch,
                        status: selectedStatus,
                        jobId: selectedJob,
                    }
                );

                if (isActive) {
                    setApplications(response.applications);
                    setTotalElements(response.totalElements);
                    setTotalPages(response.totalPages);
                    setHasNext(response.hasNext);
                    setHasPrevious(response.hasPrevious);
                    setCurrentPage(response.currentPage);
                }
            } catch (err) {
                if (isActive) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load applications"
                    );
                }
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        }

        fetchApplications();

        return () => {
            isActive = false;
        };
    }, [
        organizationId,
        currentPage,
        pageSize,
        debouncedSearch,
        selectedStatus,
        selectedJob,
    ]);

    const handleStatusChange = (value: string) => {
        setSelectedStatus(value as ApplicationStatus | "");
        setCurrentPage(0);
    };

    const handleJobChange = (value: string) => {
        setSelectedJob(value);
        setCurrentPage(0);
    };

    const handlePageSizeChange = (value: number) => {
        setPageSize(value);
        setCurrentPage(0);
    };

    const startRecord =
        totalElements === 0 ? 0 : currentPage * pageSize + 1;

    const endRecord = Math.min(
        (currentPage + 1) * pageSize,
        totalElements
    );

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <Link
                        href={`/dashboard/organizations/${organizationId}`}
                        className="text-sm text-indigo-600 hover:text-indigo-700"
                    >
                        ← Back to workspace
                    </Link>

                    <h1 className="mt-4 text-2xl font-bold text-gray-900">
                        Applications
                    </h1>

                    <p className="mt-1 text-sm text-gray-600">
                        Track and manage job applications belonging to this
                        organization.
                    </p>
                </div>

                <Link
                    href={`/dashboard/organizations/${organizationId}/applications/new`}
                    className="rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-indigo-700"
                >
                    + Create Application
                </Link>
            </div>

            {/* Search and filters */}
            <div className="mt-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {/* Search */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Search applications
                        </label>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setCurrentPage(0);
                            }}
                            placeholder="Candidate, email or job title..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    {/* Status filter */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Filter by status
                        </label>

                        <select
                            value={selectedStatus}
                            onChange={(e) =>
                                handleStatusChange(e.target.value)
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500"
                        >
                            <option value="">All statuses</option>

                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {status.replace("_", " ")}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Job filter */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Filter by job
                        </label>

                        <select
                            value={selectedJob}
                            onChange={(e) =>
                                handleJobChange(e.target.value)
                            }
                            disabled={isLoadingJobs}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 disabled:bg-gray-100"
                        >
                            <option value="">
                                {isLoadingJobs
                                    ? "Loading jobs..."
                                    : "All jobs"}
                            </option>

                            {jobs.map((job) => (
                                <option key={job.id} value={job.id}>
                                    {job.title}
                                </option>
                            ))}
                        </select>

                        {jobsError && (
                            <p className="mt-1 text-xs text-red-600">
                                {jobsError}
                            </p>
                        )}
                    </div>
                </div>

                <div className="mt-4 flex justify-end">
                    <button
                        type="button"
                        onClick={() => {
                            setSearch("");
                            setSelectedStatus("");
                            setSelectedJob("");
                            setCurrentPage(0);
                        }}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                    >
                        Clear filters
                    </button>
                </div>
            </div>

            <div className="mt-5 flex justify-end">
    <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1">
        <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`rounded-md px-4 py-2 text-sm font-medium ${
                viewMode === "list"
                    ? "bg-indigo-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
            }`}
        >
            List View
        </button>

        <button
            type="button"
            onClick={() => setViewMode("kanban")}
            className={`rounded-md px-4 py-2 text-sm font-medium ${
                viewMode === "kanban"
                    ? "bg-indigo-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
            }`}
        >
            Kanban View
        </button>
    </div>
</div>

            {/* Loading */}
            {viewMode === "list" && isLoading && (
                <p className="mt-8 text-sm text-gray-500">
                    Loading applications...
                </p>
            )}

            {/* Error */}
            {!isLoading && error && (
                <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Empty state */}
            {!isLoading && !error && applications.length === 0 && (
                <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {totalElements === 0 && !search &&
                        !selectedStatus && !selectedJob
                            ? "No applications yet"
                            : "No matching applications"}
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        {totalElements === 0 && !search &&
                        !selectedStatus && !selectedJob
                            ? "Create an application to start tracking candidates through your recruitment pipeline."
                            : "Try changing your search or filters."}
                    </p>

                    {totalElements === 0 && !search &&
                    !selectedStatus && !selectedJob && (
                        <Link
                            href={`/dashboard/organizations/${organizationId}/applications/new`}
                            className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            Create your first application
                        </Link>
                    )}
                </div>
            )}

            {viewMode === "kanban" && (
    <ApplicationKanbanBoard
        organizationId={organizationId}
        search={debouncedSearch}
        jobId={selectedJob}
    />
)}

            {/* Applications list */}
            {viewMode === "list" && !isLoading && !error && applications.length > 0 && (
                <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
                        <h2 className="font-semibold text-gray-900">
                            All Applications ({totalElements})
                        </h2>

                        <div className="flex items-center gap-2">
                            <label
                                htmlFor="pageSize"
                                className="text-sm text-gray-600"
                            >
                                Show
                            </label>

                            <select
                                id="pageSize"
                                value={pageSize}
                                onChange={(e) =>
                                    handlePageSizeChange(
                                        Number(e.target.value)
                                    )
                                }
                                className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm text-gray-800"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                        </div>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {applications.map((application) => (
                            <Link
                                key={application.applicationId}
                                href={`/dashboard/organizations/${organizationId}/applications/${application.applicationId}`}
                                className="flex flex-col justify-between gap-4 px-5 py-4 transition hover:bg-gray-50 sm:flex-row sm:items-center"
                            >
                                <div>
                                    <h3 className="font-medium text-gray-900">
                                        {application.candidateName}
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {application.candidateEmail}
                                    </p>

                                    <p className="mt-2 text-sm text-gray-700">
                                        Job: {application.jobTitle}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-400">
                                        Applied:{" "}
                                        {new Date(
                                            application.appliedAt
                                        ).toLocaleDateString()}
                                    </p>
                                </div>

                                <div className="flex items-center">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                                            statusStyles[application.status] ??
                                            "bg-gray-100 text-gray-700"
                                        }`}
                                    >
                                        {application.status.replace("_", " ")}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col justify-between gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-gray-600">
                            Showing{" "}
                            <span className="font-medium text-gray-900">
                                {startRecord}–{endRecord}
                            </span>{" "}
                            of{" "}
                            <span className="font-medium text-gray-900">
                                {totalElements}
                            </span>{" "}
                            applications
                        </p>

                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                disabled={!hasPrevious || isLoading}
                                onClick={() =>
                                    setCurrentPage((previous) =>
                                        Math.max(0, previous - 1)
                                    )
                                }
                                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <span className="text-sm text-gray-600">
                                Page {currentPage + 1} of {totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={!hasNext || isLoading}
                                onClick={() =>
                                    setCurrentPage((previous) => previous + 1)
                                }
                                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
