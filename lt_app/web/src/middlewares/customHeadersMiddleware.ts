import { NextFetchEvent, NextMiddleware, NextRequest, NextResponse } from "next/server";

export function customHeadersMiddleware(middleware: NextMiddleware): NextMiddleware {
    return async (request: NextRequest, event: NextFetchEvent) => {
        
        const response = await middleware(request, event);

        if (response instanceof NextResponse) {
            const pathname = request.nextUrl.pathname;
            response.headers.set("x-pathname", pathname);
        }

        return response;
    };
}