interface ErrorType {
    type: 'auth-failure' | 'application-error';
    message: string;
}

export type { ErrorType }