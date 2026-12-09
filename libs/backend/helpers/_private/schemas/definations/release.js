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
                "code": await schemas.universal.string.key(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            "trim": true,
                            "unique": true,
                            "required": {
                                "enable": true
                            },
                            "match": {
                                "enable": true,
                                "value": utils.regex.string.key.value
                            }
                        }
                    }
                }, val(extra, 'schema.code', {}))),

                "title": await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": true
                            },
                            "minLength": {},
                            "maxLength": {
                                "value": 100,
                            }
                        }
                    }
                }, val(extra, 'schema.title', {}))),

                "environment": req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "current": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['release.environments.list'], 'release.environments.map.dev', {
                            "configs": {
                                "mongodb": {
                                    "required": {
                                        "enable": false
                                    },
                                }
                            }
                        }), val(extra, 'schema.environment.schema.current', {})))
                    }
                }, val(extra, 'schema.environment', {})),

                "promotions": req.helpers.json.merge({
                    "type": "list",
                    "configs": {},
                    "childs": {
                        "environment": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['release.environments.list'], '', {
                            "configs": {
                                "mongodb": {
                                    "required": {
                                        "enable": true
                                    },
                                }
                            }
                        }), val(extra, 'schema.promotions.childs.environment', {}))),

                        "status": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['release.promotion.statuses.list'], 'release.promotion.statuses.map.pending', {
                            "configs": {
                                "mongodb": {
                                    "required": {
                                        "enable": true
                                    },
                                }
                            }
                        }), val(extra, 'schema.promotions.childs.status', {}))),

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
                        }, val(extra, 'schema.promotions.childs.order', {}))),

                        "deployed": req.helpers.json.merge({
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
                                }, val(extra, 'schema.promotions.childs.deployed.schema.by', {}))),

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
                                }, val(extra, 'schema.promotions.childs.deployed.schema.at', {}))
                            },
                        }, val(extra, 'schema.promotions.childs.deployed', {})),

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
                        }, val(extra, 'schema.promotions.childs.comment', {}))),
                    }
                }, val(extra, 'schema.promotions', {})),

                "status": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['release.statuses.list'], 'release.statuses.map.planning', {
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": true
                            },
                        }
                    }
                }), val(extra, 'schema.status', {}))),

                "scheduled": req.helpers.json.merge({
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
                        }, val(extra, 'schema.scheduled.schema.by', {}))),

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
                        }, val(extra, 'schema.scheduled.schema.at', {}))
                    },
                }, val(extra, 'schema.scheduled', {})),

                "frozen": req.helpers.json.merge({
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
                        }, val(extra, 'schema.frozen.schema.by', {}))),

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
                        }, val(extra, 'schema.frozen.schema.at', {}))
                    },
                }, val(extra, 'schema.frozen', {})),

                "released": req.helpers.json.merge({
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
                        }, val(extra, 'schema.released.schema.by', {}))),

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
                        }, val(extra, 'schema.released.schema.at', {}))
                    },
                }, val(extra, 'schema.released', {})),

                "checklists":req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "isChecked":await schemas.universal.boolean(req, req.helpers.json.merge({}, val(extra, 'schema.checklists.schema.isChecked', {}))),
                        "label":await schemas.universal.text.title(req, req.helpers.json.merge({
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
                        }, val(extra, 'schema.checklists.schema.label', {}))),

                        "checked":req.helpers.json.merge({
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
                                }, val(extra, 'schema.checklists.schema.checked.schema.by', {}))),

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
                                }, val(extra, 'schema.checklists.schema.checked.schema.at', {}))
                            },
                        }, val(extra, 'schema.checklists.schema.checked', {}))
                    },
                }, val(extra, 'schema.checklists', {})),

                "release":req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "manager":req.helpers.json.merge({
                            "type": "nested",
                            "schema": {
                                "id": await schemas.universal.mongoId(req, req.helpers.json.merge({
                                    "configs": {
                                        "mongodb": {
                                            //"ref":'User',
                                            "unique": false,
                                            "required": {
                                                "enable": false
                                            }
                                        }
                                    }
                                }, val(extra, 'schema.release.schema.manager.schema.id', {})))
                            },
                        }, val(extra, 'schema.release.schema.manager', {}))
                    }

                }, val(extra, 'schema.release', {}))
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