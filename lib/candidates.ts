export interface CandidateRequest {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string | null;
}

export interface CandidateUpdateRequest {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string | null;
}

export interface CandidateListItem {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface CandidateListResponse {
  message: string;
  candidates: CandidateListItem[];
  success: boolean;
  currentPage: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface CandidateResponse {
    message: string;
    candidateId: string;
    success: boolean;
}


export async function getOrganizationCandidates(
  organizationId: string,
  page: number = 0,
  size: number = 10,
  search: string = ""
): Promise<CandidateListResponse> {
  const queryParams = new URLSearchParams({
    page: String(page),
    size: String(size),
    search,
  });

  const response = await fetch(
    `/api/organizations/${organizationId}/candidates?${queryParams.toString()}`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  const responseText = await response.text();

  let data: any = {};

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error("The server returned an invalid response.");
    }
  }

  if (!response.ok) {
    throw new Error(
      data.message ||
        data.error ||
        `Request failed with status ${response.status}`
    );
  }

  return data as CandidateListResponse;
}


export async function getCandidateById(
    organizationId: string,
    candidateId: string
): Promise<CandidateListItem> {
    const response = await fetch(
        `/api/organizations/${organizationId}/candidates/${candidateId}`,
        {
            method: "GET",
            cache: "no-store",
        }
    );

  const responseText = await response.text();

  let data: any = {};

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error("The server returned an invalid response.");
    }
  }

  if (!response.ok) {
    throw new Error(
      data.message ||
        data.error ||
        `Request failed with status ${response.status}`
    );
  }

  return data;
}

export async function createCandidate(
    organizationId: string,
    request: CandidateRequest
): Promise<CandidateResponse> {
    const response = await fetch(
        `/api/organizations/${organizationId}/candidates`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(request),
        }
    );

    const responseText = await response.text();

    let data: any = {};

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error("The server returned an invalid response.");
        }
    }

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
}

export async function updateCandidate(
    organizationId: string,
    candidateId: string,
    request: CandidateUpdateRequest
): Promise<CandidateResponse> {
    const response = await fetch(
        `/api/organizations/${organizationId}/candidates/${candidateId}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(request),
        }
    );

  const responseText = await response.text();

  let data: any = {};

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error("The server returned an invalid response.");
    }
  }

  if (!response.ok) {
    throw new Error(
      data.message ||
        data.error ||
        `Request failed with status ${response.status}`
    );
  }

  return data;
}
