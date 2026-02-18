import { proxyRequest, withErrorHandling } from "@/lib/api-proxy";

export async function GET() {
  return withErrorHandling(async () => {
    return proxyRequest("/providers/", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
  });
}
