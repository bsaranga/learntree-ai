import { RedirectIfAuthenticated } from "@/actions/sessionActions"

export default async function Login() {
    
    await RedirectIfAuthenticated();
    
    return (
        <>
            <div id="g_id_onload"
                data-client_id={`${process.env.AUTH_GOOGLE_ID}`}
                data-login_uri={`${process.env.GOOGLE_POST_HANDLER}`}
                data-auto_prompt="false">
            </div>
            <div className="g_id_signin"
                data-type="standard"
                data-size="large"
                data-theme="outline"
                data-text="sign_in_with"
                data-shape="rectangular"
                data-logo_alignment="left">
            </div>
        </>
    )
}