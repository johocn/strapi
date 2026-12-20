declare const _default: {
    "content-api": {
        type: "content-api";
        routes: ({
            method: "GET" | "POST";
            path: string;
            handler: string;
            config: {
                auth: boolean;
            };
        } | {
            method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
            path: string;
            handler: string;
            config: {
                auth: boolean;
                policies: {
                    name: string;
                    config: {
                        allow: "overdue" | "full" | "disposal" | "payment" | "read" | "storage" | "deduction";
                    };
                }[];
            };
        })[];
    };
};
export default _default;
