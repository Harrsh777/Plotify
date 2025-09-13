import { NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  // For custom authentication, we'll let the client-side components handle authentication
  // The middleware will just pass through and let the dashboard page handle auth checks
  return NextResponse.next();
}

export const config = {
  matcher: ["/addhome", "/dashboard"],
};