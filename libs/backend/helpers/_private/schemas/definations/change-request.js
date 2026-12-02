const utils = process.aioBeLibs('helpers/_private/utils');

const get = async (name, schemas, req, extra) => {
    if (name) {
        const val = req.helpers.json.val;
        const isobj = req.helpers.data.type.is(extra, 'object')
        const rval = {
            "collection": {
                "name": name
            },
            "schema": {
                "rootId": await schemas.universal.mongoId(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            //index:true,
                            "unique": false,
                            "required": {
                                "enable": true
                            }
                        }
                    }
                }, val(extra, 'schema.rootId', {}))),

                "description": await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": true
                            },
                            "minLength": {},
                            "maxLength": {
                                "value": 2000,
                            }
                        }
                    }
                }, val(extra, 'schema.description', {}))),

                "createdBy": await schemas.universal.text.key(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            "default": {
                                "value":`'system'`,
                                "enable": true
                            },
                            "required": {
                                "enable": true
                            }
                        }
                    }
                }, val(extra, 'schema.createdBy', {}))),

                "checksum": await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": true
                            },
                            "minLength": {},
                            "maxLength": {
                                "value": 2000,
                            }
                        }
                    }
                }, val(extra, 'schema.checksum', {}))),

                "versionTag": await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            //index:true,
                            "trim": true,
                            "required": {
                                "enable": true
                            },
                            "minLength": {},
                            "maxLength": {
                                "value": 20,
                            }
                        }
                    }
                }, val(extra, 'schema.versionTag', {}))),

                "nodesSnapshot": req.helpers.json.merge({
                    "type": "arrayList",
                    "configs": {
                        "mongodb": {
                            type: `[{
                                type:mdb.Types.Mixed,
                            }]`,
                            "required": {
                                "value": true,
                                "enable": true,
                            }
                        }
                    }
                }, val(extra, 'draft.nodesSnapshot', {})),

                "compiledSnapshot": await schemas.universal.object(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            "required": {
                                "value": true,
                                "enable": true
                            }
                        }
                    }
                }, val(extra, 'schema.compiledSnapshot', {}))),
            }
        };

        if (isobj) {
            return req.helpers.json.merge(rval, extra);
        } else {
            return rval;
        }
    } else {
        return false
    }
}

// treeReleaseSchema.index({ rootId: 1, versionTag: 1 }, { unique: true });

exports.get = get;