import { jwtDecode } from 'jwt-decode';
import client_config from "@/client_config";
import { getAccessToken } from "@auth0/nextjs-auth0";

let cachedToken: string | null = null;
let expiry: number | undefined = undefined;
let eta: number | null = null;

async function getCachedToken(): Promise<string> {
  
  if (expiry != null) {
    eta = Math.ceil(expiry - ((new Date()).getTime()/1000));
    
    if (cachedToken != null && (eta != null && eta > 0)) {
      return cachedToken;
    }
  }

  cachedToken = await getAccessToken();
  expiry = jwtDecode(cachedToken).exp;
  eta = Math.ceil(expiry! - ((new Date()).getTime()/1000));

  return cachedToken;
}

async function neoFetchClient(url: string, options?: RequestInit): Promise<Response> {
  const token = await getCachedToken();
  if (options) {
    return fetch(`${client_config.base_url}${url}`, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
      }
    });
  } else {
    return fetch(`${client_config.base_url}${url}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    });
  }
}

export { neoFetchClient };