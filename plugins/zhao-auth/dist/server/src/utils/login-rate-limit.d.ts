export declare const clientIp: (ctx: any) => string;
export declare const isLoginRateLimited: (ip: string, identifier: string) => boolean;
export declare const recordLoginAttempt: (ip: string, identifier: string) => void;
export declare const loginRateLimitBody: {
    code: string;
    error: string;
};
