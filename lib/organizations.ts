export interface OrganizationRequest {
    name: string;
    address: string;
    website?: string;
    logoUrl?: string;
}

export interface OrganizationResponse {
    organizationId: string;
    message: string;
    organizationName: string;
    success: boolean;
}

export interface OrganizationListItem {
    organizationId: string;
    organizationName: string;
    address: string;
    website: string | null;
    logoUrl: string| null;
    role: string;
}

export async function getMyOrganizations(): Promise<OrganizationListItem[]> {
    const response = await fetch("/api/organizations", {
        method: "GET",
        cache: "no-store",
    });
    const data = await response.json();

    if(!response.ok) {
        throw new Error(data.error || "Failed to fetch organizations");
    }

    return data;
}

export async function createOrganization(request: OrganizationRequest): Promise<OrganizationResponse> {
    const response = await fetch("/api/organizations", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
    });
    
    const data = await response.json();

    if(!response.ok) {
        throw new Error(data.error || "Failed to create organization");
    }

    return data;
}