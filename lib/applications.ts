
export type ApplicationStatus =
    | "APPLIED"
    | "SCREENING"
    | "SHORTLISTED"
    | "INTERVIEW"
    | "OFFER"
    | "HIRED"
    | "REJECTED";

export interface ApplicationListItem {
    applicationId: string;

    candidateId: string;
    candidateName: string;
    candidateEmail: string;

    jobId: string;
    jobTitle: string;

    status: ApplicationStatus;

    appliedAt: string;
    createdAt: string;
    updatedAt: string;
}

export interface ApplicationListResponse {
  message: string;
  applications: ApplicationListItem[];
  success: boolean;
  currentPage: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface ApplicationFilters {
  page?: number;
  size?: number;
  search?: string;
  status?: ApplicationStatus | "";
  jobId?: string;
}

export interface ApplicationResponse {
    message: string;
    applicationId: string;
    success: boolean;
}

export interface ApplicationRequest {
    candidateId: string;
    jobId: string;
}

export interface ApplicationStatusUpdateRequest {
    status: ApplicationStatus;
}

export interface ApplicationStatusHistoryItem {
    id: string;
    previousStatus: ApplicationStatus | null;
    newStatus: ApplicationStatus;
    changedByUserId: string;
    changedAt: string;
}

export interface ApplicationStatusHistoryResponse {
    message: string;
    history: ApplicationStatusHistoryItem[];
    success: boolean;
}

export interface AllowedApplicationStatusesResponse {
    allowedStatuses: ApplicationStatus[];
    success: boolean;
}

// Get all applications belonging to an organization
export async function getOrganizationApplications(
  organizationId: string,
  filters: ApplicationFilters = {}
): Promise<ApplicationListResponse> {
  const params = new URLSearchParams();

  params.set("page", String(filters.page ?? 0));
  params.set("size", String(filters.size ?? 10));

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.jobId) {
    params.set("jobId", filters.jobId);
  }

  const response = await fetch(
    `/api/organizations/${organizationId}/applications?${params.toString()}`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Failed to fetch applications"
    );
  }

  return data;
}

// Get application details
export async function getApplicationById(
    organizationId: string,
    applicationId: string
): Promise<ApplicationListItem> {
    const response = await fetch(
        `/api/organizations/${organizationId}/applications/${applicationId}`,
        {
            method: "GET",
            cache: "no-store",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
}

// Create an application
export async function createApplication(
    organizationId: string,
    request: ApplicationRequest
): Promise<ApplicationResponse> {
    const response = await fetch(
        `/api/organizations/${organizationId}/applications`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(request),
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
}

// Update application status
export async function updateApplicationStatus(
    organizationId: string,
    applicationId: string,
    status: ApplicationStatus
): Promise<ApplicationResponse> {
    const response = await fetch(
        `/api/organizations/${organizationId}/applications/${applicationId}/status`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ status }),
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
}

// Get application status history
export async function getApplicationStatusHistory(
    organizationId: string,
    applicationId: string
): Promise<ApplicationStatusHistoryResponse> {
    const response = await fetch(
        `/api/organizations/${organizationId}/applications/${applicationId}/status-history`,
        {
            method: "GET",
            cache: "no-store",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
}

export async function getAllowedApplicationStatuses(
  organizationId: string,
  applicationId: string
): Promise<AllowedApplicationStatusesResponse> {
  const response = await fetch(
    `/api/organizations/${organizationId}/applications/${applicationId}/allowed-statuses`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Failed to fetch allowed statuses"
    );
  }

  return data;
}
