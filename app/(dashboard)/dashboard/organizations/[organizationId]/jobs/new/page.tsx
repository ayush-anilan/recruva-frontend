
"use client";

import { createJob } from "@/lib/jobs";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const jobSchema = z.object({
    title: z.string().trim().min(1, "Job title is required"),
    description: z.string().trim().min(1, "Job description is required"),
    location: z.string(),
    category: z.string(),
});

type JobFormData = z.infer<typeof jobSchema>;

export default function NewJobPage() {
    const params = useParams<{ organizationId: string }>();
    const organizationId = params.organizationId;
    const router = useRouter();

    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<JobFormData>({
        resolver: zodResolver(jobSchema),
        defaultValues: {
            title: "",
            description: "",
            location: "",
            category: "",
        },
    });

    const onSubmit = async (data: JobFormData) => {
        setServerError("");

        try {
            const response = await createJob(organizationId, {
                title: data.title.trim(),
                description: data.description.trim(),
                location: data.location.trim() || undefined,
                category: data.category.trim() || undefined,
            });

            if (response.success) {
                router.push(
                    `/dashboard/organizations/${organizationId}/jobs`
                );
                router.refresh();
            } else {
                setServerError(response.message || "Unable to create job");
            }
        } catch (error: unknown) {
            setServerError(
                error instanceof Error
                    ? error.message
                    : "An unexpected error occurred"
            );
        }
    };

    const inputClass =
        "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

    return (
        <main className="mx-auto max-w-2xl">
            <div className="mb-6">
                <Link
                    href={`/dashboard/organizations/${organizationId}/jobs`}
                    className="text-sm text-indigo-600 hover:text-indigo-700"
                >
                    ← Back to jobs
                </Link>

                <h1 className="mt-4 text-2xl font-bold text-gray-900">
                    Create Job
                </h1>

                <p className="mt-2 text-sm text-gray-600">
                    Add a new job opening to your organization.
                </p>
            </div>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
                <div>
                    <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Job Title *
                    </label>

                    <input
                        id="title"
                        type="text"
                        placeholder="e.g. Java Backend Developer"
                        {...register("title")}
                        className={inputClass}
                    />

                    {errors.title && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.title.message}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="description"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Job Description *
                    </label>

                    <textarea
                        id="description"
                        rows={6}
                        placeholder="Describe the job responsibilities and requirements..."
                        {...register("description")}
                        className={inputClass}
                    />

                    {errors.description && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.description.message}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="location"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Location
                    </label>

                    <input
                        id="location"
                        type="text"
                        placeholder="e.g. Bangalore or Remote"
                        {...register("location")}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label
                        htmlFor="category"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Category
                    </label>

                    <input
                        id="category"
                        type="text"
                        placeholder="e.g. Software Development"
                        {...register("category")}
                        className={inputClass}
                    />
                </div>

                {serverError && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {serverError}
                    </p>
                )}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Link
                        href={`/dashboard/organizations/${organizationId}/jobs`}
                        className="rounded-lg border border-gray-300 px-5 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSubmitting ? "Creating..." : "Create Job"}
                    </button>
                </div>
            </form>
        </main>
    );
}
