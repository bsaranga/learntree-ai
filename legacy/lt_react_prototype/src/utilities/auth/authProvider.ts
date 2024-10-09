import useAuthStore from "../../stores/authStore";
import AuthStatus from "../../types/AuthStatus";

interface AuthProvider {
    authStatus(): Promise<AuthStatus>;
    signin(username: string, password: string): Promise<void>;
    signout(): Promise<void>;
}
  
export const authProvider: AuthProvider = {
    async authStatus() {
        const authStatusResponse = await fetch('/id/authstatus');
        return new Promise((resolve) => {
            if (authStatusResponse.status === 200) {
                authStatusResponse.json().then((data: AuthStatus) => {
                    resolve(data);
                })
            } else {
                resolve({
                    isAuthenticated: false,
                    username: "" 
                });
            }
        })
    },
    async signin(username: string, password: string) {
        
        await fetch('/id/login?useCookies=true', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: username,
                password: password
            })
        });
    },
    async signout() {
        await fetch('/id/logout');
        useAuthStore.setState({ userIdentity: null });
    },
};