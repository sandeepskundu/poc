const utils = process.aioBeLibs('helpers/_private/utils');
const constants = process.aioBeLibs('helpers/_private/constants');

const getEnumValFromMap = async (req, map) => {
    if (map) {
        return req.helpers.json.get(await constants(), map, '')
    }

    return map;
}

const enums = async (req, enummap, dvalmap, extend) => {
    return req.helpers.json.merge({
        "type": `stringKey`,
        "configs": {
            "mongodb": {
                "trim": true,
                "unique": false,
                "default": {
                    "enable": true,
                    "value": `'${await getEnumValFromMap(req, dvalmap)}'`
                },
                "match": {
                    "enable": true,
                    "message": "",
                    "value": await req.helpers.enums.builder.async.init(req, enummap, { node: 'id', regex: true })
                }
            }
        }
    }, extend || {});
}

const get = async (name, schemas, req, extra) => {
    if (name) {
        const val = req.helpers.json.val;
        const isobj = req.helpers.data.type.is(extra, 'object')
        const rval = {
            "collection": {
                "name": name
            },
            "schema": {
                "release": req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "id": await schemas.universal.mongoId(req, req.helpers.json.merge({
                            "configs": {
                                "mongodb": {
                                    //"ref":'Release',
                                    "unique": false,
                                    "required": {
                                        "enable": true
                                    }
                                }
                            }
                        }, val(extra, 'schema.release.schema.id', {})))
                    },
                }, val(extra, 'schema.release', {})),

                "changeRequest": req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "id": await schemas.universal.mongoId(req, req.helpers.json.merge({
                            "configs": {
                                "mongodb": {
                                    //"ref":'ChangeRequest',
                                    "unique": false,
                                    "required": {
                                        "enable": true
                                    }
                                }
                            }
                        }, val(extra, 'schema.changeRequest.schema.id', {})))
                    },
                }, val(extra, 'schema.changeRequest', {})),

                "status": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['release.mappingStatus.list'], 'release.mappingStatus.map.included', {
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": false
                            },
                        }
                    }
                }), val(extra, 'schema.status', {}))),

                "deploy": req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "order": await schemas.universal.number.value(req, req.helpers.json.merge({
                            "configs": {
                                "mongodb": {
                                    "required": {
                                        "enable": true
                                    },
                                    "default": {
                                        "value": 0,
                                        "enable": true
                                    }
                                }
                            }
                        }, val(extra, 'schema.deploy.schema.order', {}))),
                    }
                }, val(extra, 'schema.deploy', {})),

                "notes": await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": true
                            },
                            "minLength": {},
                            "maxLength": {
                                "value": 3000
                            }
                        }
                    }
                }, val(extra, 'schema.notes', {}))),

                "mapped": req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "by": await schemas.universal.mongoId(req, req.helpers.json.merge({
                            "configs": {
                                "mongodb": {
                                    //"ref":'User',
                                    "unique": false,
                                    "required": {
                                        "enable": false
                                    }
                                }
                            }
                        }, val(extra, 'schema.mapped.schema.by', {}))),

                        "at": req.helpers.json.merge({
                            "type": `date`,
                            "configs": {
                                "mongodb": {
                                    "required": {
                                        "value": false,
                                        "enable": false,
                                    },
                                    "default": {
                                        "enable": false,
                                        "value": `Date.now()`
                                    }
                                }
                            }
                        }, val(extra, 'schema.mapped.schema.at', {}))
                    },
                }, val(extra, 'schema.mapped', {}))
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

// releaseSchema.index({ status: 1, 'environment.current': 1 });

exports.get = get;