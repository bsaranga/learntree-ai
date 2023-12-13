export async function getUserInfo() {
    const result = await fetch('http://localhost:5000/manage/info', {
        mode: "cors"
    });
    
    return result.status === 401 ? false : result.json();
}


export async function login(username: string, password: string) {
    const result = await fetch("http://localhost:5000/login?useCookies=true", {
        method: "POST",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: username, password })
    });

    return result;
}