import { proxyRequest, withErrorHandling } from "@/lib/api-proxy";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    const path = queryString ? `/translations?${queryString}` : "/translations/";
    return proxyRequest(path, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
  });
}
