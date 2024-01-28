interface IUserInfo {
    id: string;
    name: string;
    email: string;
}

async function getUserInfo(): Promise<IUserInfo | null> {
    const response = await fetch('/id/userinfo');

    return new Promise((resolve) => {
        if (response.status === 200)
            response.json().then((data: {type: string, value: string}[]) => {
                const id = data.filter(d => d.type.includes('/nameidentifier'))[0].value
                const name = data.filter(d => d.type.includes('fullname'))[0].value
                const email = data.filter(d => d.type.includes('/emailaddress'))[0].value

                resolve({
                    id: id,
                    name: name,
                    email: email
                } as IUserInfo)
            })
        else resolve(null)
    })
}

export { getUserInfo }