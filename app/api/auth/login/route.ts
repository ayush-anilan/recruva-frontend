
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        const backendUrl =
            process.env.BACKEND_API_URL || "http://localhost:8080/api";

        const response = await fetch(`${backendUrl}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "text/plain",
            },
            body: JSON.stringify({ email, password }),
            cache: "no-store",
        });

        if (!response.ok) {
            const errorBody = await response.text();

            return NextResponse.json(
                { error: errorBody || "Invalid email or password" },
                { status: response.status }
            );
        }

        // Spring Boot returns a plain-text JWT
        const token = (await response.text()).trim();

        if (!token) {
            return NextResponse.json(
                { error: "Login failed. No token received." },
                { status: 502 }
            );
        }

        const result = NextResponse.json({
            success: true,
            message: "Login successful",
        });

        // Store JWT in an HttpOnly cookie
        result.cookies.set("recruva_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24,
        });

        return result;

    } catch (error) {
        console.error("Login API error:", error);

        return NextResponse.json(
            { error: "Unable to connect to the authentication service" },
            { status: 500 }
        );
    }
}
