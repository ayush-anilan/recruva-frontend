
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND_API_URL =
    process.env.BACKEND_API_URL || "http://localhost:8080/api";

type RouteContext = {
    params: Promise<{ organizationId: string }>;
};

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  const { organizationId } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("recruva_token")?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  const queryString = request.nextUrl.search;

  const response = await fetch(
    `${BACKEND_API_URL}/organizations/${organizationId}/applications${queryString}`,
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
}

export async function POST(
    request: NextRequest,
    { params }: RouteContext
) {
    const { organizationId } = await params;

    const cookieStore = await cookies();
    const token = cookieStore.get("recruva_token")?.value;

    if (!token) {
        return NextResponse.json(
            { message: "Unauthorized" },
            { status: 401 }
        );
    }

    const body = await request.json();

    const response = await fetch(
        `${BACKEND_API_URL}/organizations/${organizationId}/applications`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
                Accept: "application/json",
            },
            body: JSON.stringify(body),
            cache: "no-store",
        }
    );

    const data = await response.text();

    return new NextResponse(data || null, {
        status: response.status,
        headers: {
            "Content-Type":
                response.headers.get("Content-Type") ||
                "application/json",
        },
    });
}