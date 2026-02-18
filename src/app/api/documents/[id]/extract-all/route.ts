import { proxyRequest, withErrorHandling } from "@/lib/api-proxy";
import { NextRequest } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return withErrorHandling(async () => {
    const body = await request.text();
    return proxyRequest(`/documents/${id}/extract-all`, {
      method: "POST",
      body,
      headers: { "Content-Type": "application/json" },
    });
  });
}
