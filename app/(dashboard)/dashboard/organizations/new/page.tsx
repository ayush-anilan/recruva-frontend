"use client";

import { createOrganization } from "@/lib/organizations";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";

const organizationSchema = z.object({
    name: z.string().trim().min(1, "Organization name is required"),
    address: z.string().trim().min(1, "Address is required"),
    website: z.url("Enter a valid website URL").or(z.literal("")),
    logoUrl: z.url("Enter a valid logo URL").or(z.literal("")),
});

type organizationFormData = z.infer<typeof organizationSchema>;

export default function NewOrganizationPage() {
    const [serverError, setServerError] = useState("");
    const [successData, setSuccessData] = useState<{ organizationId: string; organizationName: string } | null>(null);

    const { register, handleSubmit, reset, formState: { errors, isSubmitting }, } = useForm<organizationFormData>({
        resolver: zodResolver(organizationSchema),
        defaultValues: {
            name: "",
            address: "",
            website: "",
            logoUrl: "",
        },
    });

    const onSubmit = async (data: organizationFormData) => {
        setServerError("");
        setSuccessData(null);

        try {
            const response = await createOrganization({
                name: data.name.trim(),
                address: data.address.trim(),
                website: data.website.trim() || undefined,
                logoUrl: data.logoUrl.trim() || undefined,
            })
            if (response.success) {
                setSuccessData({
                    organizationId: response.organizationId,
                    organizationName: response.organizationName,
                });

                reset();
            } else {
                setServerError(response.message || "Failed to create organization");
            }
        } catch (error: unknown) {
            setServerError(error instanceof Error ? error.message : "An unexpected error occurred");
        }
    }

    const inputClass =
        "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

    return (
        <main className="mx-auto max-w-2xl">
            <div className="mb-6">
                <Link
                    href="/dashboard"
                    className="text-sm text-indigo-600 hover:text-indigo-700"
                >
                    ← Back to dashboard
                </Link>

                <h2 className="mt-4 text-2xl font-bold text-gray-900">
                    Create Organization
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                    Set up your organization to start managing recruitment.
                </p>
            </div>

            {successData && (
                <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4">
                    <h3 className="font-semibold text-green-800">
                        Organization created successfully!
                    </h3>

                    <p className="mt-1 text-sm text-green-700">
                        {successData.organizationName}
                    </p>

                    <p className="mt-2 break-all text-xs text-green-700">
                        Organization ID: {successData.organizationId}
                    </p>

                    <button
                        type="button"
                        onClick={() => setSuccessData(null)}
                        className="mt-3 text-sm font-medium text-green-800 underline"
                    >
                        Create another organization
                    </button>
                </div>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
                <div>
                    <label
                        htmlFor="name"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Organization Name *
                    </label>

                    <input
                        id="name"
                        type="text"
                        placeholder="e.g. Recruva Technologies"
                        {...register("name")}
                        className={inputClass}
                    />

                    {errors.name && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.name.message}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="address"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Address *
                    </label>

                    <textarea
                        id="address"
                        rows={3}
                        placeholder="Enter organization address"
                        {...register("address")}
                        className={inputClass}
                    />

                    {errors.address && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.address.message}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="website"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Website
                    </label>

                    <input
                        id="website"
                        type="url"
                        placeholder="https://example.com"
                        {...register("website")}
                        className={inputClass}
                    />

                    {errors.website && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.website.message}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="logoUrl"
                        className="block text-sm font-medium text-gray-700"
                    >
                        Logo URL
                    </label>

                    <input
                        id="logoUrl"
                        type="url"
                        placeholder="https://example.com/logo.png"
                        {...register("logoUrl")}
                        className={inputClass}
                    />

                    {errors.logoUrl && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.logoUrl.message}
                        </p>
                    )}
                </div>

                {serverError && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {serverError}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isSubmitting
                        ? "Creating organization..."
                        : "Create Organization"}
                </button>
            </form>
        </main>
    );
}