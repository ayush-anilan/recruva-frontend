import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";


export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("recruva_token")?.value;

        if(!token) {
            return NextResponse.json({ error: "Authentication Required" }, { status: 401 });
        }

        const backendUrl = process.env.BACKEND_URL || "http://localhost:8080/api";

        const response = await fetch(`${backendUrl}/organizations`, {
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
        console.error("Organization API error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}


export async function POST(request: NextRequest) {

    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("recruva_token")?.value;

        if(!token) {
            return NextResponse.json({ error: "Authentication Required" }, { status: 401 });
        }

        const body = await request.json();

        const backendUrl = process.env.BACKEND_URL || "http://localhost:8080/api";

        const response = await fetch(`${backendUrl}/organizations`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(body),
            cache: "no-store"
        });

        const responseBody = await response.text();

        return new NextResponse(responseBody, {
            status: response.status,
            headers: {
                "Content-Type": response.headers.get("Content-Type") || "application/json"
            }
        });
    } catch (error) {
        console.error("Organization API error:", error);

        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}