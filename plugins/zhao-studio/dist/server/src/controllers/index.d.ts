declare const _default: {
    collect: ({ strapi }: {
        strapi: any;
    }) => {
        listSources(ctx: any): Promise<void>;
        createSource(ctx: any): Promise<void>;
        updateSource(ctx: any): Promise<void>;
        deleteSource(ctx: any): Promise<void>;
        createTask(ctx: any): Promise<void>;
        fetchSelectedContent(ctx: any): Promise<void>;
        confirmImport(ctx: any): Promise<void>;
        listTasks(ctx: any): Promise<void>;
        getTask(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
    };
    draft: ({ strapi }: {
        strapi: any;
    }) => {
        list(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
        create(ctx: any): Promise<void>;
        update(ctx: any): Promise<void>;
        delete(ctx: any): Promise<void>;
    };
    publish: ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        listPlatforms(ctx: any): Promise<void>;
        createPlatform(ctx: any): Promise<void>;
        updatePlatform(ctx: any): Promise<void>;
        deletePlatform(ctx: any): Promise<void>;
        listAccounts(ctx: any): Promise<void>;
        createAccount(ctx: any): Promise<void>;
        updateAccount(ctx: any): Promise<void>;
        deleteAccount(ctx: any): Promise<void>;
        publishArticle(ctx: any): Promise<void>;
        publishVideo(ctx: any): Promise<void>;
        publishGallery(ctx: any): Promise<void>;
        publishContent(ctx: any): Promise<any>;
        listRecords(ctx: any): Promise<void>;
        getRecordDetail(ctx: any): Promise<any>;
        retryPublish(ctx: any): Promise<void>;
        syncStatus(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
        findOnePlatform(ctx: any): Promise<void>;
        findOneAccount(ctx: any): Promise<void>;
        createSchedule(ctx: any): Promise<void>;
        listSchedules(ctx: any): Promise<void>;
        findOneSchedule(ctx: any): Promise<any>;
        cancelSchedule(ctx: any): Promise<void>;
        getDouyinSchema(ctx: any): Promise<any>;
        previewPublish(ctx: any): Promise<any>;
    };
    'publish-video': ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        list(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
        create(ctx: any): Promise<void>;
        update(ctx: any): Promise<void>;
        delete(ctx: any): Promise<void>;
    };
    'publish-gallery': ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        list(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
        create(ctx: any): Promise<void>;
        update(ctx: any): Promise<void>;
        delete(ctx: any): Promise<void>;
    };
    'internal-api': ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        listArticles(ctx: any): Promise<void>;
        getArticle(ctx: any): Promise<void>;
        searchArticles(ctx: any): Promise<void>;
        getCategories(ctx: any): Promise<void>;
        getChannels(ctx: any): Promise<void>;
    };
    ai: ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        getConfig(ctx: any): Promise<void>;
        updateConfig(ctx: any): Promise<void>;
        generateSummary(ctx: any): Promise<void>;
        optimizeTitle(ctx: any): Promise<void>;
        rewriteContent(ctx: any): Promise<void>;
        convertLanguage(ctx: any): Promise<void>;
        testConnection(ctx: any): Promise<void>;
        chat(ctx: any): Promise<any>;
    };
    analytics: ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        trackPageView(ctx: any): Promise<void>;
        trackInviteView(ctx: any): Promise<void>;
        trackAdClick(ctx: any): Promise<void>;
        trackReadBehavior(ctx: any): Promise<void>;
        trackUserRegister(ctx: any): Promise<void>;
        _tenantOpts(ctx: any): {
            siteDocumentId: any;
            isAdmin: boolean;
        };
        listAdSlots(ctx: any): Promise<void>;
        createAdSlot(ctx: any): Promise<void>;
        updateAdSlot(ctx: any): Promise<void>;
        deleteAdSlot(ctx: any): Promise<void>;
        getOverview(ctx: any): Promise<void>;
        getArticleStats(ctx: any): Promise<void>;
        getAdSlotStats(ctx: any): Promise<void>;
        getDeviceStats(ctx: any): Promise<void>;
        getRegionStats(ctx: any): Promise<void>;
        getUserStats(ctx: any): Promise<void>;
        findOneAdSlot(ctx: any): Promise<void>;
    };
    'knowledge-index': ({ strapi }: {
        strapi: any;
    }) => {
        list(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
        create(ctx: any): Promise<void>;
        update(ctx: any): Promise<void>;
        delete(ctx: any): Promise<void>;
    };
    'browser-log': ({ strapi }: {
        strapi: any;
    }) => {
        list(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
    };
    'stat-summary': ({ strapi }: {
        strapi: any;
    }) => {
        list(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
    };
    'sync-event-api': {
        list(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
        resolve(ctx: any): Promise<void>;
        createFromWebhook(ctx: any): Promise<void>;
    };
    'promo-channel': ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        list(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
        create(ctx: any): Promise<void>;
        update(ctx: any): Promise<void>;
        delete(ctx: any): Promise<void>;
    };
    'promo-campaign': ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        list(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
        create(ctx: any): Promise<void>;
        update(ctx: any): Promise<void>;
        delete(ctx: any): Promise<void>;
    };
    'ab-test': ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        list(ctx: any): Promise<void>;
        findOne(ctx: any): Promise<void>;
        create(ctx: any): Promise<void>;
        start(ctx: any): Promise<void>;
        stop(ctx: any): Promise<void>;
        report(ctx: any): Promise<void>;
        pickVariant(ctx: any): Promise<void>;
    };
    'channel-report': ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        getChannelReport(ctx: any): Promise<void>;
    };
    ad: ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        getZoneByPosition(ctx: any): Promise<void>;
        getAllZones(ctx: any): Promise<void>;
        listZones(ctx: any): Promise<void>;
        createZone(ctx: any): Promise<void>;
        findOneZone(ctx: any): Promise<void>;
        updateZone(ctx: any): Promise<void>;
        deleteZone(ctx: any): Promise<void>;
        listContents(ctx: any): Promise<void>;
        createContent(ctx: any): Promise<void>;
        findOneContent(ctx: any): Promise<void>;
        updateContent(ctx: any): Promise<void>;
        deleteContent(ctx: any): Promise<void>;
    };
    poster: ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        getTemplate(ctx: any): Promise<void>;
        resolveTemplate(ctx: any): Promise<void>;
        seedTemplates(ctx: any): Promise<void>;
        listTemplates(ctx: any): Promise<void>;
        createTemplate(ctx: any): Promise<void>;
        findOneTemplate(ctx: any): Promise<void>;
        updateTemplate(ctx: any): Promise<void>;
        deleteTemplate(ctx: any): Promise<void>;
        cloneTemplate(ctx: any): Promise<void>;
        batchSaveElements(ctx: any): Promise<void>;
        listElements(ctx: any): Promise<void>;
        createElement(ctx: any): Promise<void>;
        updateElement(ctx: any): Promise<void>;
        deleteElement(ctx: any): Promise<void>;
    };
    oauth: ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        getAuthorizeUrl(ctx: any): Promise<void>;
        handleCallback(ctx: any): Promise<void>;
        getStatus(ctx: any): Promise<void>;
        revoke(ctx: any): Promise<void>;
    };
    rpa: ({ strapi }: {
        strapi: import('@strapi/types/dist/core').Strapi;
    }) => {
        getCookiesStatus(ctx: any): Promise<void>;
        saveCookies(ctx: any): Promise<void>;
        clearCookies(ctx: any): Promise<void>;
        startLogin(ctx: any): Promise<void>;
        finishLogin(ctx: any): Promise<void>;
        cancelLogin(ctx: any): Promise<void>;
    };
};
export default _default;
//# sourceMappingURL=index.d.ts.map