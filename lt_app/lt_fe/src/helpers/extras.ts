import * as jose from 'jose';

async function getImageBase64(imageUrl: string) {
  try {
    // Fetch the image
    const response = await fetch(imageUrl);
    const arrayBuffer = await response.arrayBuffer();

    // Convert the array buffer to a Buffer
    const buffer = Buffer.from(arrayBuffer);

    // Convert the Buffer to a base64 string
    const base64String = buffer.toString('base64');

    return `data:${response.headers.get('content-type')};base64,${base64String}`;
  } catch (error) {
    console.error('Error fetching or converting image:', error);
    return null;
  }
}

async function createToken(payload: any, secret: Uint8Array, algo: string = 'HS256'): Promise<string> {
  return await new jose.SignJWT(payload)
      .setProtectedHeader({alg: algo})
      .setIssuedAt()
      .setIssuer(process.env.ISSUER!)
      .setAudience(process.env.AUDIENCE!)
      .setExpirationTime(process.env.SESSION_EXPIRY!)
      .sign(secret);
}

export { getImageBase64, createToken }