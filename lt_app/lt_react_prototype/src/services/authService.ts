import IUserIdentity from "../types/UserIdentity";

async function getUserInfo(): Promise<IUserIdentity | null> {
    const response = await fetch('/id/userinfo');

    return new Promise((resolve) => {
        if (response.status === 200)
            response.json().then((data: {type: string, value: string}[]) => {
                const id = data.filter(d => d.type.includes('nameidentifier'))[0].value // take strict matching using regex
                const name = data.filter(d => d.type.includes('name'))[2].value // take strict matching using regex
                const email = data.filter(d => d.type.includes('/emailaddress'))[0].value
                const pictureUrl = data.filter(d => d.type.includes('picture'))[0].value

                resolve({
                    userId: id,
                    name: name,
                    email: email,
                    pictureUrl: pictureUrl
                })
            })
        else resolve(null)
    })
}

export { getUserInfo }