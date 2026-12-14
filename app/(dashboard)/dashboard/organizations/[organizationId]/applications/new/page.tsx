"use client";
import { createApplication } from "@/lib/applications";
import { CandidateListItem, getOrganizationCandidates } from "@/lib/candidates";
import { getOrganizationJobs, JobListItem } from "@/lib/jobs";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CreateApplicationPage() {
    const params = useParams<{ organizationId: string }>();
    const organizationId = params.organizationId;

    const router = useRouter();

    const [candidates, setCandidates] = useState<CandidateListItem[]>([]);
    const [jobs, setJobs] = useState<JobListItem[]>([]); 

    const [candidateId, setCandidateId] = useState("");
    const [jobId, setJobId] = useState("");

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadFormData = async () => {
            try {
                setIsLoading(true);
                setError("");

                const [firstCandidatePage, jobResponse] = await Promise.all([
                    getOrganizationCandidates(organizationId, 0, 100), // Fetch first 100 candidates
                    getOrganizationJobs(organizationId),
                ]);

                const allCandidates = [...firstCandidatePage.candidates];

                for (
                    let page = 1;
                    page < firstCandidatePage.totalPages;
                    page++
                ) {
                    const candidatePage = await getOrganizationCandidates(
                        organizationId,
                        page,
                        100
                    );
                    allCandidates.push(...candidatePage.candidates);
                }

                setCandidates(allCandidates);
                setJobs(jobResponse.jobs.filter((job) => job.status === "PUBLISHED"));
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load application form"
                    );
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        loadFormData();

        return () => {
            cancelled = true;
        };
    }, [organizationId]);

        const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!candidateId || !jobId) {
            setError("Please select a candidate and a job");
            return;
        }

        
        try {
            setIsSubmitting(true);
            setError("");
            // Submit the application
            const response = await createApplication(organizationId, { candidateId, jobId });

            if (response.success && response.applicationId) {
                // Redirect to the applications list page
                router.push(`/dashboard/organizations/${organizationId}/applications/${response.applicationId}`);
            } else {
                setError(response.message || "Unable to create application");
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to create application"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-3xl">
            <Link
                href={`/dashboard/organizations/${organizationId}/applications`}
                className="text-sm text-indigo-600 hover:text-indigo-700"
            >
                ← Back to applications
            </Link>

            <div className="mt-5">
                <h1 className="text-2xl font-bold text-gray-900">
                    Create Application
                </h1>

                <p className="mt-1 text-sm text-gray-600">
                    Select a candidate and a published job to create an
                    application.
                </p>
            </div>

            <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                {isLoading ? (
                    <p className="text-sm text-gray-500">
                        Loading candidates and jobs...
                    </p>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="candidate"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Candidate <span className="text-red-500">*</span>
                            </label>

                            <select
                                id="candidate"
                                value={candidateId}
                                onChange={(event) =>
                                    setCandidateId(event.target.value)
                                }
                                required
                                disabled={candidates.length === 0}
                                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-100"
                            >
                                <option value="">
                                    Select a candidate
                                </option>

                                {candidates.map((candidate) => (
                                    <option
                                        key={candidate.id}
                                        value={candidate.id}
                                    >
                                        {candidate.firstName} {candidate.lastName}
                                        {" — "}
                                        {candidate.email}
                                    </option>
                                ))}
                            </select>

                            {candidates.length === 0 && (
                                <p className="mt-2 text-sm text-amber-600">
                                    No candidates available. Add a candidate
                                    before creating an application.
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="job"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Job <span className="text-red-500">*</span>
                            </label>

                            <select
                                id="job"
                                value={jobId}
                                onChange={(event) =>
                                    setJobId(event.target.value)
                                }
                                required
                                disabled={jobs.length === 0}
                                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-100"
                            >
                                <option value="">
                                    Select a published job
                                </option>

                                {jobs.map((job) => (
                                    <option key={job.id} value={job.id}>
                                        {job.title}
                                        {job.location ? ` — ${job.location}` : ""}
                                    </option>
                                ))}
                            </select>

                            {jobs.length === 0 && (
                                <p className="mt-2 text-sm text-amber-600">
                                    No published jobs available. Publish a job
                                    before creating an application.
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
                            <Link
                                href={`/dashboard/organizations/${organizationId}/applications`}
                                className="rounded-lg border border-gray-300 px-5 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                disabled={
                                    isSubmitting ||
                                    candidates.length === 0 ||
                                    jobs.length === 0
                                }
                                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSubmitting
                                    ? "Creating..."
                                    : "Create Application"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
