export type JobStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

export interface JobListItem {
    id: string;
    title: string;
    description: string;
    location: string | null;
    category: string | null;
    status: JobStatus;
    postedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface JobListResponse {
    message: string;
    jobs: JobListItem[];
    success: boolean;
}

export interface JobRequest {
    title: string;
    description: string;
    location?: string | null;
    category?: string | null;
}

export interface JobResponse {
    message: string;
    jobTitle: string;
    success: boolean;
}

export interface JobStatusUpdateRequest {
    status: JobStatus;
}

export async function getJobById(organizationId: string, jobId: string): Promise<JobListItem> {
    const response = await fetch(`/api/organizations/${organizationId}/jobs/${jobId}`, {
        method: "GET",
        cache: "no-store"
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Unable to fetch job");
    }

    return data;
}

export async function getOrganizationJobs(organizationId: string): Promise<JobListResponse> {
    const response = await fetch(`/api/organizations/${organizationId}/jobs`, {
        method: "GET",
        cache: "no-store"
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Unable to fetch jobs");
    }

    return data;
}

export async function createJob(organizationId: string, request: JobRequest): Promise<JobResponse> {
    const response = await fetch(`/api/organizations/${organizationId}/jobs`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Unable to create job");
    }

    return data;
}


export async function updateJob(
    organizationId: string,
    jobId: string,
    request: JobRequest
): Promise<JobResponse> {
    const response = await fetch(
        `/api/organizations/${organizationId}/jobs/${jobId}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(request)
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Unable to update job");
    }

    return data;
}

export async function updateJobStatus(
    organizationId: string,
    jobId: string,
    request: JobStatus
): Promise<JobResponse> {
    const response = await fetch(
        `/api/organizations/${organizationId}/jobs/${jobId}/status`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: request })
        }
    );
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || "Unable to update job status");
    }
    return data;
}
