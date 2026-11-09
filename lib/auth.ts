import { api } from "./api";

export interface RegisterRequest {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber?: string;
}

export interface RegisterResponse {
    message: string;
    email: string;
    success: boolean;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    success: boolean;
    message: string;
}

export async function registerUser(request: RegisterRequest): Promise<RegisterResponse> {
    const response = await api.post<RegisterResponse>("/auth/register", request);
    return response.data;
} 

export async function loginUser(request: LoginRequest): Promise<LoginResponse> {
    const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
    });
    
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || "Login failed");
    }

    return data;
}

export async function logoutUser(): Promise<void> {
    const response = await fetch("/api/auth/logout", {
        method: "POST",
    });

    if (!response.ok) {
        throw new Error("Unable to logout. Please try again.");
    }
}