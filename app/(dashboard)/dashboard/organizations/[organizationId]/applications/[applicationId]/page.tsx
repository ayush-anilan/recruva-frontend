
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  getApplicationById,
  getApplicationStatusHistory,
  ApplicationListItem,
  ApplicationStatusHistoryItem,
  ApplicationStatus,
  getAllowedApplicationStatuses,
  updateApplicationStatus,
} from "@/lib/applications";

export default function ApplicationDetailsPage() {
  const params = useParams();

  const organizationId = params.organizationId as string;
  const applicationId = params.applicationId as string;

  const [application, setApplication] =
    useState<ApplicationListItem | null>(null);

  const [history, setHistory] =
    useState<ApplicationStatusHistoryItem[]>([]);

  const [allowedStatuses, setAllowedStatuses] = useState<ApplicationStatus[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus | "">("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadApplication() {
      try {
        setLoading(true);
        setError("");

        const [applicationData, historyData, allowedData] = await Promise.all([
          getApplicationById(organizationId, applicationId),
          getApplicationStatusHistory(organizationId, applicationId),
          getAllowedApplicationStatuses(organizationId, applicationId),
        ]);

        setApplication(applicationData);
        setHistory(historyData.history);
        setAllowedStatuses(allowedData.allowedStatuses);
        setSelectedStatus("");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load application."
        );
      } finally {
        setLoading(false);
      }
    }

    loadApplication();
  }, [organizationId, applicationId]);

  async function handleStatusUpdate() {
    if (!selectedStatus) return;

    try {
      setUpdatingStatus(true);
      setStatusMessage("");

      await updateApplicationStatus(organizationId, applicationId, selectedStatus);

      setStatusMessage("Application Status updated successfully.");

      // Reload application details, history, and allowed transitions
      const [applicationData, historyData, allowedData] = await Promise.all([
        getApplicationById(organizationId, applicationId),
        getApplicationStatusHistory(organizationId, applicationId),
        getAllowedApplicationStatuses(organizationId, applicationId),
      ]);

      setApplication(applicationData);
      setHistory(historyData.history);
      setAllowedStatuses(allowedData.allowedStatuses);
      setSelectedStatus("");
    } catch (err) {
      setStatusMessage(
        err instanceof Error
          ? err.message
          : "Failed to update application status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  if (loading) {
    return <div className="p-6">Loading application...</div>;
  }

  if (error || !application) {
    return (
      <div className="p-6">
        <p className="text-red-600">
          {error || "Application not found."}
        </p>

        <Link
          href={`/dashboard/organizations/${organizationId}/applications`}
          className="mt-4 inline-block text-indigo-600"
        >
          Back to applications
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6">
      <Link
        href={`/dashboard/organizations/${organizationId}/applications`}
        className="text-sm text-indigo-600 hover:underline"
      >
        ← Back to applications
      </Link>

      <div className="mt-6">
        <h1 className="text-2xl font-bold text-gray-900">Application Details</h1>
        <p className="mt-1 text-sm text-gray-500">
          View candidate and application information.
        </p>
      </div>

      <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Candidate Information</h2>

        <div className="mt-4 space-y-3">
          <div>
            <p className="text-sm text-gray-500">Name</p>
            <p className="font-medium text-gray-800">{application.candidateName}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-medium text-gray-800">{application.candidateEmail}</p>
          </div>
        </div>

        <hr className="my-6" />

        <h2 className="text-lg font-semibold text-gray-900">Job Information</h2>

        <div className="mt-4">
          <p className="text-sm text-gray-500">Job Title</p>
          <p className="font-medium text-gray-800">{application.jobTitle}</p>
        </div>

        <hr className="my-6" />

        <h2 className="text-lg font-semibold text-gray-900">Application Information</h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <span className="mt-1 inline-block rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
              {application.status}
            </span>
          </div>

          <div>
            <p className="text-sm text-gray-500">Applied At</p>
            <p className="font-medium text-gray-800">
              {new Date(application.appliedAt).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">
          Update Application Status
        </h2>

        {allowedStatuses.length > 0 ? (
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="mb-2 block text-sm text-gray-600">
                New Status
              </label>

              <select
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(e.target.value as ApplicationStatus)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800"
              >
                <option value="">Select a status</option>

                {allowedStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleStatusUpdate}
              disabled={!selectedStatus || updatingStatus}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updatingStatus ? "Updating..." : "Update Status"}
            </button>
          </div>
        ) : (
          <p className="mt-3 text-sm text-gray-500">
            No further status transitions are available for your account.
          </p>
        )}

        {statusMessage && (
          <p className="mt-3 text-sm text-gray-700">
            {statusMessage}
          </p>
        )}
      </div>

      <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Status History</h2>

        {history.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">
            No status history available.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {history.map((item) => (
              <div
                key={item.id}
                className="border-l-2 border-indigo-500 pl-4"
              >
                <p className="font-medium text-gray-800">
                  {item.previousStatus
                    ? `${item.previousStatus} → ${item.newStatus}`
                    : `Application created → ${item.newStatus}`}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {new Date(item.changedAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
