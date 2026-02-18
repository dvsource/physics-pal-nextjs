import { proxyRequest, withErrorHandling } from "@/lib/api-proxy";
import { NextRequest } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return withErrorHandling(async () => {
    return proxyRequest(`/documents/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return withErrorHandling(async () => {
    const body = await request.text();
    return proxyRequest(`/documents/${id}`, {
      method: "PATCH",
      body,
      headers: { "Content-Type": "application/json" },
    });
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return withErrorHandling(async () => {
    return proxyRequest(`/documents/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
  });
}
