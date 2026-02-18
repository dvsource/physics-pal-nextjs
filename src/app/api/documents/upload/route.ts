import { proxyRequest, withErrorHandling } from "@/lib/api-proxy";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const formData = await request.formData();
    return proxyRequest("/documents/upload", {
      method: "POST",
      body: formData,
    });
  });
}
