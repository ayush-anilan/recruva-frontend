import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

interface RouteContext{
    params: Promise<{
        organizationId: string
    }>
}

export async function GET(request: NextRequest, {params}: RouteContext) {
    try {
        const { organizationId } = await params;

        const cookieStore = await cookies();
        const token = cookieStore.get("recruva_token")?.value;

        if(!token) {
            return NextResponse.json({ error: "Authentication required" }, { status: 401 });
        }
        
        const backendUrl = process.env.BACKEND_API_URL || "http://localhost:8080/api";

        const response = await fetch(`${backendUrl}/organizations/${organizationId}/jobs`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            },
            cache: "no-store"
        });

        const responseBody = await response.text();

        return new NextResponse(responseBody, {
            status: response.status,
            headers: {
                "Content-Type": response.headers.get("content-type") || "application/json"
            }
        });
    } catch (error) {
        console.error("Jobs API error:", error);

        return NextResponse.json({ error: "An error occurred while processing the request" }, { status: 500 });
    }
}

export async function POST(request: NextRequest, {params}: RouteContext) {
    try {
        const { organizationId } = await params;

        const cookieStore = await cookies();
        const token = cookieStore.get("recruva_token")?.value;

        if(!token) {
            return NextResponse.json({ error: "Authentication required" }, { status: 401 });
        }

        const body = await request.json();

        const backendUrl = process.env.BACKEND_API_URL || "http://localhost:8080/api";

        const response = await fetch(`${backendUrl}/organizations/${organizationId}/jobs`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
                Accept: "application/json"
            },
            body: JSON.stringify(body),
            cache: "no-store"
        });

        const responseBody = await response.text();

        return new NextResponse(responseBody, {
            status: response.status,
            headers: {
                "Content-Type": response.headers.get("content-type") || "application/json"
            }
        });
    } catch (error) {
        console.error("Jobs API error:", error);

        return NextResponse.json({ error: "An error occurred while processing the request" }, { status: 500 });
    }
}
