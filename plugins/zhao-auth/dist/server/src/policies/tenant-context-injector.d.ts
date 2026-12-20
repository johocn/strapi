declare const tenantContextInjector: (policyContext: any, config: any, { strapi }: {
    strapi: any;
}) => Promise<boolean>;
export default tenantContextInjector;
