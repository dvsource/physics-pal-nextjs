import { proxyRequest, withErrorHandling } from "@/lib/api-proxy";
import { NextRequest } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const dpi = searchParams.get("dpi") || "150";
  
  return withErrorHandling(async () => {
    return proxyRequest(`/pages/${id}/thumbnail?dpi=${dpi}`, {
      method: "GET",
    });
  });
}
