import { Core } from '../../../../../node_modules/@strapi/strapi';
declare const _default: ({ strapi }: {
    strapi: Core.Strapi;
}) => {
    getZoneByPosition(position: string, siteDomain?: string, siteDocumentId?: string): Promise<{
        zone: null;
        contents: never[];
    } | {
        zone: import('@strapi/types/dist/modules/documents').AnyDocument;
        contents: any;
    }>;
    getAllZones(siteDomain?: string, siteDocumentId?: string): Promise<any[]>;
    listZones(query?: any, opts?: {
        siteDocumentId?: string;
        isAdmin?: boolean;
    }): Promise<{
        records: any;
        meta: {
            pagination: {
                page: number;
                pageSize: number;
                total: number;
                pageCount: number;
            };
        };
    }>;
    createZone(data: any, opts?: {
        siteDocumentId?: string;
        isAdmin?: boolean;
    }): Promise<import('@strapi/types/dist/modules/documents').AnyDocument>;
    findOneZone(documentId: string, opts?: {
        siteDocumentId?: string;
        isAdmin?: boolean;
    }): Promise<any>;
    updateZone(documentId: string, data: any, opts?: {
        siteDocumentId?: string;
        isAdmin?: boolean;
    }): Promise<import('@strapi/types/dist/modules/documents').AnyDocument | null>;
    deleteZone(documentId: string, opts?: {
        siteDocumentId?: string;
        isAdmin?: boolean;
    }): Promise<boolean>;
    listContents(query?: any, opts?: {
        siteDocumentId?: string;
        isAdmin?: boolean;
    }): Promise<{
        records: any;
        meta: {
            pagination: {
                page: number;
                pageSize: number;
                total: number;
                pageCount: number;
            };
        };
    }>;
    createContent(data: any, opts?: {
        siteDocumentId?: string;
        isAdmin?: boolean;
    }): Promise<import('@strapi/types/dist/modules/documents').AnyDocument>;
    findOneContent(documentId: string, opts?: {
        siteDocumentId?: string;
        isAdmin?: boolean;
    }): Promise<any>;
    updateContent(documentId: string, data: any, opts?: {
        siteDocumentId?: string;
        isAdmin?: boolean;
    }): Promise<import('@strapi/types/dist/modules/documents').AnyDocument | null>;
    deleteContent(documentId: string, opts?: {
        siteDocumentId?: string;
        isAdmin?: boolean;
    }): Promise<boolean>;
};
export default _default;
//# sourceMappingURL=ad.d.ts.map