declare const _default: {
  "kind": "collectionType",
  "collectionName": "zhao_tire_station_messages",
  "info": {
    "singularName": "tire-station-message",
    "pluralName": "tire-station-messages",
    "displayName": "站内信"
  },
  "options": {
    "draftAndPublish": false
  },
  "pluginOptions": {
    "content-manager": { "visible": true },
    "content-type-builder": { "visible": false }
  },
  "attributes": {
    "type": {
      "type": "enumeration",
      "enum": ["overdue", "notice", "pending_disposal", "disposal", "payment", "manual"],
      "default": "manual"
    },
    "level": {
      "type": "enumeration",
      "enum": ["info", "warning", "urgent"],
      "default": "info"
    },
    "title": {
      "type": "string",
      "required": true
    },
    "content": {
      "type": "text"
    },
    "status": {
      "type": "enumeration",
      "enum": ["unread", "read"],
      "default": "unread"
    },
    "orderNo": {
      "type": "string",
      "maxLength": 40
    },
    "orderId": {
      "type": "integer"
    },
    "customerPhone": {
      "type": "string",
      "maxLength": 20
    },
    "meta": {
      "type": "json"
    },
    "readAt": {
      "type": "datetime"
    },
    "order": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "plugin::zhao-tire.tire-order"
    },
    "operator": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "admin::user"
    }
  }
}
;

export default _default;
