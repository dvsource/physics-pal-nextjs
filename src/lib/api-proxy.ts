const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

export async function proxyRequest(
  path: string,
  init: RequestInit
): Promise<Response> {
  const url = `${BACKEND_URL}/api${path}`;
  
  const headers = new Headers(init.headers);
  
  const contentType = headers.get("content-type");
  if (contentType?.includes("multipart/form-data")) {
    headers.delete("content-type");
  }
  
  const response = await fetch(url, {
    ...init,
    headers,
  });

  return response;
}

export function withErrorHandling(handler: () => Promise<Response>): Promise<Response> {
  return handler().catch((error) => {
    console.error("API Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  });
}
