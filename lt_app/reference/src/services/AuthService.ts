export async function getUserInfo(): Promise<boolean|any> {
    const result = await fetch('/id/manage/info');
    
    return result.status === 401 ? false : result.json();
}

export async function getUserClaims() {
    return (await fetch('/id/userInfo')).json();
}

export async function login(username: string, password: string): Promise<Response> {
    const result = await fetch("/id/login?useCookies=true", {
        method: "POST",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: username, password })
    });

    return result;
}

export function logout() {
    return fetch('/id/logout').then(res => {
        if (res.status == 200) 
            return true;
        else return false;
    }).catch(err => {
        console.error(err);
    })
}