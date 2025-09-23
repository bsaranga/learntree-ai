import createClient from "openapi-fetch";
import type { paths } from "./schema";

export class FetchClientBuilder {
  private baseUrl: string;
  private headers: Record<string, string> = {};

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  withAuthorization(token: string): this {
    this.headers["Authorization"] = `Bearer ${token}`;
    return this;
  }

  build() {
    return createClient<paths>({
      baseUrl: this.baseUrl,
      headers: this.headers,
    });
  }
}
