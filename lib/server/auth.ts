import { cookies } from "next/headers";
import "server-only";

export interface CurrentUser {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {

    const cookieStore = await cookies();
    const token = cookieStore.get("recruva_token")?.value;

    if (!token) {
        return null;
    }

    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:8080/api";

    try{
        const response = await fetch(`${backendUrl}/auth/me`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json",
            },
            cache: "no-store",
        });

        if (response.status === 401) {
            return null;
        }

        if(!response.ok) {
            throw new Error(`Authentication service returned ${response.status}`);
        }

        const user: CurrentUser = await response.json();
        return user;
    } catch (error) {
        console.error("Failed to validate user session:", error);
        return null;
    }

}