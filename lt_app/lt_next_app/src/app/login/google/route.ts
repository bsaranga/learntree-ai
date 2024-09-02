export async function POST(request: Request) {
    
    const formData = await request.formData()
    const googleJwt = formData.get('credential');

    const [algo, payload, secret] = googleJwt?.toString().split('.');
    
    console.log(atob(algo));

    return Response.json(JSON.parse(atob(payload)));
}