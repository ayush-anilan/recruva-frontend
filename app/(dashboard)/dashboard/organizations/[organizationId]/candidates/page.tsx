
"use client";

import {
    getOrganizationCandidates,
    CandidateListItem,
} from "@/lib/candidates";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function CandidatesPage() {
    const params = useParams<{ organizationId: string }>();
    const organizationId = params.organizationId;

    const [candidates, setCandidates] = useState<CandidateListItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    const [totalElements, setTotalElements] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [hasNext, setHasNext] = useState(false);
    const [hasPrevious, setHasPrevious] = useState(false);

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 350);

        return () => clearTimeout(timer);
    }, [search]);

    // Reset pagination when search or page size changes
    useEffect(() => {
        setCurrentPage(0);
    }, [debouncedSearch, pageSize]);

    // Fetch candidates
    useEffect(() => {
        let isActive = true;

        const fetchCandidates = async () => {
            try {
                setIsLoading(true);
                setError("");

                const response = await getOrganizationCandidates(
                    organizationId,
                    currentPage,
                    pageSize,
                    debouncedSearch
                );

                if (!isActive) return;

                setCandidates(response.candidates);
                setTotalElements(response.totalElements);
                setTotalPages(response.totalPages);
                setHasNext(response.hasNext);
                setHasPrevious(response.hasPrevious);
            } catch (err) {
                if (!isActive) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load candidates"
                );

                setCandidates([]);
                setTotalElements(0);
                setTotalPages(0);
                setHasNext(false);
                setHasPrevious(false);
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        };

        fetchCandidates();

        return () => {
            isActive = false;
        };
    }, [organizationId, currentPage, pageSize, debouncedSearch]);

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
                        Candidates
                    </h1>

                    <p className="mt-1 text-sm text-gray-600">
                        Manage candidates belonging to this organization.
                    </p>
                </div>

                <Link
                    href={`/dashboard/organizations/${organizationId}/candidates/new`}
                    className="rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-indigo-700"
                >
                    + Add Candidate
                </Link>
            </div>

            {/* Search and page size */}
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-md">
                    <svg
                        className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
                        />
                    </svg>

                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or email..."
                        className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <label
                        htmlFor="pageSize"
                        className="whitespace-nowrap text-sm text-gray-600"
                    >
                        Show:
                    </label>

                    <select
                        id="pageSize"
                        value={pageSize}
                        onChange={(e) => setPageSize(Number(e.target.value))}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>
                </div>
            </div>

            {/* Candidate list */}
            {isLoading ? (
                <div className="mt-8 rounded-xl border border-gray-200 bg-white p-8 text-center">
                    <p className="text-sm text-gray-500">
                        Loading candidates...
                    </p>
                </div>
            ) : error ? (
                <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            ) : candidates.length === 0 ? (
                <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {debouncedSearch
                            ? "No matching candidates"
                            : "No candidates yet"}
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        {debouncedSearch
                            ? "Try searching with a different name or email address."
                            : "Add your first candidate to get started."}
                    </p>

                    {debouncedSearch ? (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            className="mt-5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            Clear search
                        </button>
                    ) : (
                        <Link
                            href={`/dashboard/organizations/${organizationId}/candidates/new`}
                            className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            Add your first candidate
                        </Link>
                    )}
                </div>
            ) : (
                <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    {/* List header */}
                    <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
                        <h2 className="font-semibold text-gray-900">
                            All Candidates
                        </h2>

                        <p className="text-sm text-gray-500">
                            {totalElements}{" "}
                            {totalElements === 1 ? "candidate" : "candidates"}
                        </p>
                    </div>

                    {/* Candidate rows */}
                    <div className="divide-y divide-gray-100">
                        {candidates.map((candidate) => (
                            <Link
                                key={candidate.id}
                                href={`/dashboard/organizations/${organizationId}/candidates/${candidate.id}`}
                                className="flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-gray-50 sm:flex-row sm:items-center"
                            >
                                <div>
                                    <h3 className="font-medium text-gray-900">
                                        {candidate.firstName} {candidate.lastName}
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {candidate.email}
                                    </p>
                                </div>

                                <div className="text-sm text-gray-500">
                                    {candidate.phoneNumber || "No phone number"}
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col justify-between gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-gray-500">
                            Showing{" "}
                            <span className="font-medium text-gray-900">
                                {startRecord}-{endRecord}
                            </span>{" "}
                            of{" "}
                            <span className="font-medium text-gray-900">
                                {totalElements}
                            </span>{" "}
                            candidates
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={!hasPrevious}
                                onClick={() =>
                                    setCurrentPage((previous) => previous - 1)
                                }
                                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <span className="whitespace-nowrap px-2 text-sm text-gray-600">
                                Page {currentPage + 1} of {totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={!hasNext}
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
