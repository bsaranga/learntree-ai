import { chain } from "./middlewares/chain";
import { withAuthMiddleware } from "./middlewares/authMiddleware";
import { customHeadersMiddleware } from "./middlewares/customHeadersMiddleware";

export default chain([withAuthMiddleware, customHeadersMiddleware])

export const config = {
    matcher: [
      '/((?!login|auth/idp/google|_next/static|_next/image|login/cred/api|favicon.ico|logo.png|script.js).*)',
    ],
}