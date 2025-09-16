type ApplicationUser = {
    sid: string;
    sub: string;
    email: string | undefined;
    email_verified: boolean | undefined;
    name: string | undefined;
    createdAt: number;
}

export { type ApplicationUser }