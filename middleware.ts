import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Get user session token
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

    // Auth routes - don't check for session
    if (pathname.startsWith("/auth")) {
        return NextResponse.next();
    }

    // Public routes - don't check for session
    if (pathname === "/" || pathname.startsWith("/about") || pathname.startsWith("/contact")) {
        return NextResponse.next();
    }

    // API routes - don't check for session
    if (pathname.startsWith("/api") && !pathname.startsWith("/api/user")) {
        return NextResponse.next();
    }

    // Check if the path is within student-specific protected routes
    const isStudentRoute = pathname.startsWith("/dashboard") ||
        pathname.startsWith("/ar-learning") ||
        pathname.startsWith("/ai-notes") ||
        pathname.startsWith("/onlineCode") ||
        pathname.startsWith("/visualizer") ||
        pathname.startsWith("/my-roadmap") ||
        pathname.startsWith("/dsa") ||
        pathname.startsWith("/system-design") ||
        pathname.startsWith("/dbms") ||
        pathname.startsWith("/oops") ||
        pathname.startsWith("/os") ||
        pathname.startsWith("/cn");

    // Check if the path is within teacher-specific routes
    const isTeacherRoute = pathname.startsWith("/teacher");
    
    // If there's no session and the user is trying to access a protected route,
    // redirect to the sign-in page
    if (!token && (isStudentRoute || isTeacherRoute)) {
        return NextResponse.redirect(new URL("/auth/signin", request.url));
    }

    // Role-based access control
    if (token) {
        // Prevent students from accessing teacher routes
        if (isTeacherRoute && token.role !== 'teacher') {
            return NextResponse.redirect(new URL('/access-denied', request.url));
        }
        
        // Prevent teachers from accessing student routes
        if (isStudentRoute && token.role === 'teacher') {
            return NextResponse.redirect(new URL('/teacher/dashboard', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public (public files)
         */
        "/((?!_next/static|_next/image|favicon.ico|public).*)",
    ],
}; 