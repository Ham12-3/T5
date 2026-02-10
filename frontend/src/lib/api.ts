const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

interface SummariseRequest {
    text: string;
    mode: "short" | "medium" | "bullets";
}

interface SummariseResponse {
    summary: string;
}

interface QaRequest {
    context: string;
    question: string;
}

interface QaResponse {
    answer: string;
}

interface RewriteRequest {
    text: string;
    style: "simple" | "formal" | "shorter";
}

interface RewriteResponse {
    rewritten: string;
}

interface HealthResponse {
    ok: boolean;
}

class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = "ApiError";
    }
}

async function request<T>(endpoint: string, method: "GET" | "POST", body?: any): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

    try {
        const config: RequestInit = {
            method,
            headers: {
                "Content-Type": "application/json",
            },
            signal: controller.signal,
        };

        if (body) {
            config.body = JSON.stringify(body);
        }

        const res = await fetch(`${API_BASE_URL}${endpoint}`, config);

        if (!res.ok) {
            throw new ApiError(res.status, `API request failed: ${res.statusText}`);
        }

        return (await res.json()) as T;
    } catch (error: any) {
        if (error.name === "AbortError") {
            throw new Error("Request timed out. Please try again.");
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}

export const api = {
    summarise: (text: string, mode: "short" | "medium" | "bullets") =>
        request<SummariseResponse>("/api/summarise", "POST", { text, mode }),

    qa: (context: string, question: string) =>
        request<QaResponse>("/api/qa", "POST", { context, question }),

    rewrite: (text: string, style: "simple" | "formal" | "shorter") =>
        request<RewriteResponse>("/api/rewrite", "POST", { text, style }),

    health: () => request<HealthResponse>("/health", "GET"),
};
