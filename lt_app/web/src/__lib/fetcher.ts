import { jwtDecode } from 'jwt-decode';
import client_config from "@/client_config";
import { getAccessToken } from "@auth0/nextjs-auth0";
import createClient from "openapi-fetch";
import type { paths } from "../schema";

let cachedToken: string | null = null;
let expiry: number | undefined = undefined;
let eta: number | null = null;

async function getCachedToken(): Promise<string> {
  
  if (expiry != null) {
    eta = Math.ceil(expiry - ((new Date()).getTime()/1000));
    // TODO: Add a threshold here
    if (cachedToken != null && (eta != null && eta > 0)) {
      return cachedToken;
    }
  }

  cachedToken = await getAccessToken();
  expiry = jwtDecode(cachedToken).exp;
  eta = Math.ceil(expiry! - ((new Date()).getTime()/1000));

  return cachedToken;
}

async function getOpenApiFetchClient() {
  const token = await getCachedToken();
  
  return createClient<paths>({
    baseUrl: client_config.base_url,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export { getOpenApiFetchClient };