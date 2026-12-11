
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  CandidateListItem,
  getCandidateById,
  updateCandidate,
} from "@/lib/candidates";

export default function EditCandidatePage() {
  const params = useParams();
  const router = useRouter();

  const organizationId = params.organizationId as string;
  const candidateId = params.candidateId as string;

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
  });

  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCandidate() {
      try {
        setLoading(true);

        const candidate: CandidateListItem =
          await getCandidateById(organizationId, candidateId);

        setFormData({
          firstName: candidate.firstName,
          lastName: candidate.lastName,
          email: candidate.email,
          phoneNumber: candidate.phoneNumber || "",
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load candidate."
        );
      } finally {
        setLoading(false);
      }
    }

    loadCandidate();
  }, [organizationId, candidateId]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  }

  function validateForm() {
    const newErrors = {
      firstName: "",
      lastName: "",
      email: "",
    };

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required.";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = "Please enter a valid email address.";
    }

    setErrors(newErrors);

    return !Object.values(newErrors).some(Boolean);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!validateForm()) {
      return;
    }

    setSaving(true);

    try {
      const response = await updateCandidate(
        organizationId,
        candidateId,
        {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim(),
          phoneNumber: formData.phoneNumber.trim() || null,
        }
      );

      if (!response.success) {
        throw new Error(response.message || "Candidate update failed.");
      }

      router.push(
        `/dashboard/organizations/${organizationId}/candidates/${candidateId}`
      );
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update candidate."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const detailUrl =
    `/dashboard/organizations/${organizationId}/candidates/${candidateId}`;

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <p className="text-sm text-gray-500">
          Loading candidate details...
        </p>
      </div>
    );
  }

  if (error && !formData.firstName && !formData.lastName) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link
          href={detailUrl}
          className="text-sm text-indigo-600 hover:underline"
        >
          ← Back to candidate
        </Link>

        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <Link
        href={detailUrl}
        className="text-sm text-indigo-600 hover:underline"
      >
        ← Back to candidate
      </Link>

      <div className="mb-6 mt-5">
        <h1 className="text-2xl font-semibold text-gray-900">
          Edit Candidate
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Update candidate information.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="firstName"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                First Name *
              </label>

              <input
                id="firstName"
                name="firstName"
                type="text"
                value={formData.firstName}
                onChange={handleChange}
                className={`${inputClass} ${
                  errors.firstName ? "border-red-500" : ""
                }`}
              />

              {errors.firstName && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.firstName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="lastName"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Last Name *
              </label>

              <input
                id="lastName"
                name="lastName"
                type="text"
                value={formData.lastName}
                onChange={handleChange}
                className={`${inputClass} ${
                  errors.lastName ? "border-red-500" : ""
                }`}
              />

              {errors.lastName && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.lastName}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email Address *
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className={`${inputClass} ${
                errors.email ? "border-red-500" : ""
              }`}
            />

            {errors.email && (
              <p className="mt-1 text-xs text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="phoneNumber"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Phone Number
            </label>

            <input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              value={formData.phoneNumber}
              onChange={handleChange}
              className={inputClass}
              placeholder="Enter phone number (optional)"
            />

            <p className="mt-1 text-xs text-gray-500">
              Phone number is optional.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
            <Link
              href={detailUrl}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
