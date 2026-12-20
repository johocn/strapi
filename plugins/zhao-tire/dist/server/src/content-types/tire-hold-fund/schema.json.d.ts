declare const _default: {
  "kind": "collectionType",
  "collectionName": "zhao_tire_hold_funds",
  "info": {
    "singularName": "tire-hold-fund",
    "pluralName": "tire-hold-funds",
    "displayName": "处置挂账"
  },
  "options": {
    "draftAndPublish": false
  },
  "pluginOptions": {
    "content-manager": { "visible": true },
    "content-type-builder": { "visible": false }
  },
  "attributes": {
    "orderNo": {
      "type": "string",
      "required": true,
      "maxLength": 40
    },
    "orderId": {
      "type": "integer"
    },
    "amount": {
      "type": "integer",
      "required": true
    },
    "claimedAmount": {
      "type": "integer",
      "default": 0
    },
    "status": {
      "type": "enumeration",
      "enum": ["held", "claimed", "expired"],
      "default": "held"
    },
    "expireAt": {
      "type": "datetime"
    },
    "claimedAt": {
      "type": "datetime"
    },
    "claimNote": {
      "type": "text"
    },
    "note": {
      "type": "text"
    },
    "operator": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "admin::user"
    },
    "claimOperator": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "admin::user"
    }
  }
}
;

export default _default;
