declare const _default: {
  "kind": "collectionType",
  "collectionName": "zhao_website_cases",
  "info": {
    "singularName": "case",
    "pluralName": "cases",
    "displayName": "落地案例"
  },
  "options": {
    "draftAndPublish": false
  },
  "pluginOptions": {
    "i18n": { "localized": true },
    "content-manager": { "visible": true },
    "content-type-builder": { "visible": false }
  },
  "attributes": {
    "site": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "plugin::zhao-common.site-config",
      "required": true,
      "inversedBy": "website_cases"
    },
    "title": {
      "type": "string",
      "maxLength": 200,
      "required": true,
      "localized": true
    },
    "slug": {
      "type": "uid",
      "targetField": "title",
      "required": true,
      "localized": true
    },
    "clientName": {
      "type": "string",
      "maxLength": 100,
      "required": true,
      "localized": true
    },
    "clientLogo": {
      "type": "media"
    },
    "clientIndustry": {
      "type": "string",
      "maxLength": 50
    },
    "clientDescription": {
      "type": "text",
      "localized": true
    },
    "challenge": {
      "type": "text",
      "required": true,
      "localized": true
    },
    "solution": {
      "type": "text",
      "required": true,
      "localized": true
    },
    "results": {
      "type": "json",
      "required": true,
      "localized": true
    },
    "testimonial": {
      "type": "text",
      "localized": true
    },
    "testimonialAuthor": {
      "type": "string",
      "maxLength": 50
    },
    "testimonialTitle": {
      "type": "string",
      "maxLength": 100
    },
    "coverImage": {
      "type": "media"
    },
    "images": {
      "type": "media",
      "multiple": true
    },
    "tags": {
      "type": "relation",
      "relation": "manyToMany",
      "target": "plugin::zhao-tag.tag",
      "inversedBy": "website_cases"
    },
    "relatedProducts": {
      "type": "relation",
      "relation": "manyToMany",
      "target": "plugin::zhao-website.product",
      "inversedBy": "cases"
    },
    "isFeatured": {
      "type": "boolean",
      "default": false
    },
    "viewCount": {
      "type": "biginteger",
      "default": 0
    },
    "seoTitle": {
      "type": "string",
      "maxLength": 60,
      "localized": true
    },
    "seoDescription": {
      "type": "string",
      "maxLength": 160,
      "localized": true
    },
    "allowIndex": {
      "type": "boolean",
      "default": true
    },
    "mainEntity": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "plugin::zhao-website.knowledge-entity",
      "inversedBy": "caseMainEntities"
    },
    "mentionedEntities": {
      "type": "relation",
      "relation": "manyToMany",
      "target": "plugin::zhao-website.knowledge-entity",
      "inversedBy": "caseMentions"
    },
    "structuredData": {
      "type": "json"
    },
    "status": {
      "type": "enumeration",
      "enum": ["draft", "published", "archived"],
      "default": "draft"
    },
    "publishedAt": {
      "type": "datetime"
    },
    "deletedAt": {
      "type": "datetime",
      "default": null
    },
    "section": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "plugin::zhao-website.section",
      "inversedBy": "cases"
    }
  }
}
;

export default _default;
