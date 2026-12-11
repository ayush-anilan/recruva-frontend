
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
    CandidateListItem,
    getCandidateById,
} from "@/lib/candidates";

export default function CandidateDetailsPage() {
    const params = useParams();

    const organizationId = params.organizationId as string;
    const candidateId = params.candidateId as string;

    const [candidate, setCandidate] =
        useState<CandidateListItem | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadCandidate() {
            try {
                setLoading(true);
                setError("");

                const data = await getCandidateById(
                    organizationId,
                    candidateId
                );

                setCandidate(data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load candidate details."
                );
            } finally {
                setLoading(false);
            }
        }

        loadCandidate();
    }, [organizationId, candidateId]);

    const backUrl =
        `/dashboard/organizations/${organizationId}/candidates`;

    if (loading) {
        return (
            <div className="mx-auto max-w-4xl px-6 py-10">
                <p className="text-sm text-gray-500">
                    Loading candidate details...
                </p>
            </div>
        );
    }

    if (error || !candidate) {
        return (
            <div className="mx-auto max-w-4xl px-6 py-10">
                <Link
                    href={backUrl}
                    className="text-sm text-indigo-600 hover:underline"
                >
                    ← Back to candidates
                </Link>

                <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error || "Candidate not found."}
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl px-6 py-8">
            <Link
                href={backUrl}
                className="text-sm text-indigo-600 hover:underline"
            >
                ← Back to candidates
            </Link>

            <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">
                        Candidate Details
                    </h1>
                    <p className="mt-1 text-sm text-gray-600">
                        View candidate information.
                    </p>
                </div>

                <Link
                    href={`/dashboard/organizations/${organizationId}/candidates/${candidateId}/edit`}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                    Edit Candidate
                </Link>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-100 px-6 py-5">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {candidate.firstName} {candidate.lastName}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Candidate profile
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            First Name
                        </p>
                        <p className="mt-2 text-sm text-gray-900">
                            {candidate.firstName}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Last Name
                        </p>
                        <p className="mt-2 text-sm text-gray-900">
                            {candidate.lastName}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Email Address
                        </p>
                        <p className="mt-2 break-all text-sm text-gray-900">
                            {candidate.email}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Phone Number
                        </p>
                        <p className="mt-2 text-sm text-gray-900">
                            {candidate.phoneNumber || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Created At
                        </p>
                        <p className="mt-2 text-sm text-gray-900">
                            {new Date(candidate.createdAt).toLocaleString()}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Last Updated
                        </p>
                        <p className="mt-2 text-sm text-gray-900">
                            {new Date(candidate.updatedAt).toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
