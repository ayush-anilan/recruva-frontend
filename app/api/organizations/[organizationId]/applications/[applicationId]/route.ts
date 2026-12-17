
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_API_URL =
  process.env.BACKEND_API_URL || "http://localhost:8080/api";

type RouteContext = {
  params: Promise<{
    organizationId: string;
    applicationId: string;
  }>;
};

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { organizationId, applicationId } = await params;

    const cookieStore = await cookies();
    const token = cookieStore.get("recruva_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${BACKEND_API_URL}/organizations/${organizationId}/applications/${applicationId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    const data = await response.text();

    return new NextResponse(data || null, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") || "application/json",
      },
    });
  } catch (error) {
    console.error("Application details proxy error:", error);

    return NextResponse.json(
      { message: "Failed to fetch application details" },
      { status: 500 }
    );
  }
}
