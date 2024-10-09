import { redirect } from "react-router-dom";
import { authProvider } from "./authProvider";

export async function protectedLoader() {
    const authStatus = await authProvider.authStatus();

    if (authStatus.isAuthenticated)
        return null
    else return redirect('/login')
}