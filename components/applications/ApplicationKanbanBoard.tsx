
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    getOrganizationApplications,
    ApplicationListItem,
    ApplicationStatus,
    getAllowedApplicationStatuses,
    updateApplicationStatus,
} from "@/lib/applications";

const STATUSES: ApplicationStatus[] = [
    "APPLIED",
    "SCREENING",
    "SHORTLISTED",
    "INTERVIEW",
    "OFFER",
    "HIRED",
    "REJECTED",
];

const statusStyles: Record<ApplicationStatus, string> = {
    APPLIED: "border-blue-300 bg-blue-50",
    SCREENING: "border-yellow-300 bg-yellow-50",
    SHORTLISTED: "border-purple-300 bg-purple-50",
    INTERVIEW: "border-indigo-300 bg-indigo-50",
    OFFER: "border-emerald-300 bg-emerald-50",
    HIRED: "border-green-300 bg-green-50",
    REJECTED: "border-red-300 bg-red-50",
};

interface ColumnData {
    applications: ApplicationListItem[];
    currentPage: number;
    totalElements: number;
    hasNext: boolean;
    isLoading: boolean;
    isLoadingMore: boolean;
    error: string;
}

function createInitialColumns(): Record<ApplicationStatus, ColumnData> {
    const initialColumn: ColumnData = {
        applications: [],
        currentPage: 0,
        totalElements: 0,
        hasNext: false,
        isLoading: true,
        isLoadingMore: false,
        error: "",
    };

    return {
        APPLIED: { ...initialColumn },
        SCREENING: { ...initialColumn },
        SHORTLISTED: { ...initialColumn },
        INTERVIEW: { ...initialColumn },
        OFFER: { ...initialColumn },
        HIRED: { ...initialColumn },
        REJECTED: { ...initialColumn },
    };
}

interface ApplicationKanbanBoardProps {
    organizationId: string;
    search: string;
    jobId: string;
}

export default function ApplicationKanbanBoard({
    organizationId,
    search,
    jobId,
}: ApplicationKanbanBoardProps) {
    const [columns, setColumns] = useState(createInitialColumns);

    const [draggedApplication, setDraggedApplication] = useState<ApplicationListItem | null>(null);

    const [updatingApplicationId, setUpdatingApplicationId] = useState<string | null>(null);

    const [dragError, setDragError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    // Load the first page for all seven statuses
    useEffect(() => {
        let isActive = true;

        async function loadBoard() {
            setColumns(createInitialColumns());

            await Promise.all(
                STATUSES.map(async (status) => {
                    try {
                        const response = await getOrganizationApplications(
                            organizationId,
                            {
                                page: 0,
                                size: 10,
                                search,
                                status,
                                jobId,
                            }
                        );

                        if (!isActive) return;

                        setColumns((previous) => ({
                            ...previous,
                            [status]: {
                                applications: response.applications,
                                currentPage: response.currentPage,
                                totalElements: response.totalElements,
                                hasNext: response.hasNext,
                                isLoading: false,
                                isLoadingMore: false,
                                error: "",
                            },
                        }));
                    } catch (err) {
                        if (!isActive) return;

                        setColumns((previous) => ({
                            ...previous,
                            [status]: {
                                ...previous[status],
                                isLoading: false,
                                error:
                                    err instanceof Error
                                        ? err.message
                                        : "Failed to load applications",
                            },
                        }));
                    }
                })
            );
        }

        loadBoard();

        return () => {
            isActive = false;
        };
    }, [organizationId, search, jobId, refreshKey]);

    // Load more applications for an individual column
    async function loadMore(status: ApplicationStatus) {
        const column = columns[status];

        if (!column.hasNext || column.isLoadingMore) return;

        const nextPage = column.currentPage + 1;

        setColumns((previous) => ({
            ...previous,
            [status]: {
                ...previous[status],
                isLoadingMore: true,
                error: "",
            },
        }));

        try {
            const response = await getOrganizationApplications(
                organizationId,
                {
                    page: nextPage,
                    size: 10,
                    search,
                    status,
                    jobId,
                }
            );

            setColumns((previous) => ({
                ...previous,
                [status]: {
                    ...previous[status],
                    applications: [
                        ...previous[status].applications,
                        ...response.applications,
                    ],
                    currentPage: response.currentPage,
                    totalElements: response.totalElements,
                    hasNext: response.hasNext,
                    isLoadingMore: false,
                },
            }));
        } catch (err) {
            setColumns((previous) => ({
                ...previous,
                [status]: {
                    ...previous[status],
                    isLoadingMore: false,
                    error:
                        err instanceof Error
                            ? err.message
                            : "Failed to load more applications",
                },
            }));
        }
    }

    function handleDragStart(
        event: React.DragEvent<HTMLAnchorElement>,
        application: ApplicationListItem
    ) {
        setDraggedApplication(application);
        setDragError("");

        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", application.applicationId);
    }

    async function handleDrop(
        event: React.DragEvent<HTMLElement>,
        targetStatus: ApplicationStatus
    ) {
        event.preventDefault();

        // Capture the dragged application before awaiting anything
        const application = draggedApplication;

        if (!application) return;

        if (application.status === targetStatus) {
            setDraggedApplication(null);
            return;
        }

        if (updatingApplicationId) return;

        setDragError("");
        setUpdatingApplicationId(application.applicationId);

        try {
            const allowedResponse = await getAllowedApplicationStatuses(organizationId, application.applicationId);

            if (!allowedResponse.allowedStatuses.includes(targetStatus)) {
                setDragError(
                    `Cannot move application to ${targetStatus.replace("_", " ")}`
                );
                return;
            }

            // update using the existing PATCH API 
            await updateApplicationStatus(organizationId, application.applicationId, targetStatus);

            // Refresh all columns with the updated backend data
            setRefreshKey((prev) => prev + 1);
        } catch (err) {
            setDragError(
                err instanceof Error
                    ? err.message
                    : "Failed to update application status"
            );
        } finally {
            setUpdatingApplicationId(null);
            setDraggedApplication(null);
        }
    }

    return (
        <div className="mt-8">
            {dragError && (
                <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <span>{dragError}</span>

                    <button
                        type="button"
                        onClick={() => setDragError("")}
                        className="font-medium hover:text-red-900"
                    >
                        Dismiss
                    </button>
                </div>
            )}
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                    Recruitment Pipeline
                </h2>

                <p className="text-xs text-gray-500">
                    {STATUSES.length} stages
                </p>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-5">
                {STATUSES.map((status) => {
                    const column = columns[status];

                    return (
                        <section
                            key={status}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={(event) => {
                                void handleDrop(event, status);
                            }}
                            className={`w-[300px] min-w-[300px] rounded-xl border bg-gray-100/70 transition-colors ${draggedApplication &&
                                draggedApplication.status !== status
                                ? "border-indigo-300"
                                : "border-gray-200"
                                }`}
                        >
                            {/* Column header */}
                            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
                                <h3 className="text-sm font-semibold text-gray-800">
                                    {status.replace("_", " ")}
                                </h3>

                                <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-gray-700">
                                    {column.totalElements}
                                </span>
                            </div>

                            {/* Application cards */}
                            <div className="min-h-[200px] space-y-3 p-3">
                                {column.isLoading && (
                                    <p className="py-6 text-center text-sm text-gray-500">
                                        Loading...
                                    </p>
                                )}

                                {column.error && (
                                    <p className="rounded-lg bg-red-50 p-3 text-xs text-red-600">
                                        {column.error}
                                    </p>
                                )}

                                {!column.isLoading &&
                                    !column.error &&
                                    column.applications.length === 0 && (
                                        <p className="py-8 text-center text-xs text-gray-400">
                                            No applications
                                        </p>
                                    )}

                                {column.applications.map((application) => (
                                    <Link
                                        key={application.applicationId}
                                        draggable={updatingApplicationId !== application.applicationId}
                                        onDragStart={(event) =>
                                            handleDragStart(event, application)
                                        }
                                        onDragEnd={() => setDraggedApplication(null)}
                                        href={`/dashboard/organizations/${organizationId}/applications/${application.applicationId}`}
                                        onClick={(event) => {
                                            if (draggedApplication) {
                                                event.preventDefault();
                                            }
                                        }}
                                        className={`block rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:border-indigo-300 hover:shadow-md ${draggedApplication?.applicationId === application.applicationId
                                            ? "opacity-40"
                                            : ""
                                            }`}
                                    >
                                        <h4 className="text-sm font-semibold text-gray-900">
                                            {application.candidateName}
                                        </h4>

                                        <p className="mt-1 break-all text-xs text-gray-500">
                                            {application.candidateEmail}
                                        </p>

                                        <div className="mt-3 border-t border-gray-100 pt-3">
                                            <p className="text-xs font-medium text-gray-700">
                                                {application.jobTitle}
                                            </p>

                                            <p className="mt-2 text-xs text-gray-400">
                                                Applied:{" "}
                                                {new Date(
                                                    application.appliedAt
                                                ).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </Link>
                                ))}

                                {/* Load more */}
                                {column.hasNext && !column.isLoading && (
                                    <button
                                        type="button"
                                        onClick={() => loadMore(status)}
                                        disabled={column.isLoadingMore}
                                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        {column.isLoadingMore
                                            ? "Loading..."
                                            : "Load more"}
                                    </button>
                                )}
                            </div>
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
