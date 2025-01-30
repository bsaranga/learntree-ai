import { chain } from "./middlewares/chain";
import { withAuthMiddleware } from "./middlewares/authMiddleware";

export default chain([withAuthMiddleware])

export const config = {
    matcher: [
      '/((?!login|auth/idp/google|_next/static|_next/image|login/cred/api|favicon.ico|logo.png|script.js).*)',
    ],
}