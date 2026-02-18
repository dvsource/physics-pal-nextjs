import { proxyRequest, withErrorHandling } from "@/lib/api-proxy";
import { NextRequest } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return withErrorHandling(async () => {
    return proxyRequest(`/questions/${id}/preview`, {
      method: "GET",
    });
  });
}
