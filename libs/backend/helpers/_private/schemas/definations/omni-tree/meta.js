const utils = process.aioBeLibs('helpers/_private/utils');

const enums = async (req, enums, dvalue) => {
    return {
        "type": `stringKey`,
        "configs": {
            "mongodb": {
                "trim": true,
                "match": {
                    "enable": true,
                    "message": "",
                    "value": await req.helpers.enums.builder.async.init(req, enums, { node: 'id', regex: true })
                }
            }
        }
    }
}

const get = async (schemas, req, extra) => {
    const val = req.helpers.json.val;
    const isobj = req.helpers.data.type.is(extra, 'object')
    const rval = {
        "type": "nested",
        "configs": {
            "aioconfig": {
                "private":false
            }
        },
        "childs": {
            "lifecycle": {
                "type": "nested",
                "configs": {},
                "childs": {
                    "status": (req, req.helpers.json.merge(await enums(req, ['onmiTree.lifecycle.status'], ''), req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "default": {
                                    "value":'',
                                    "enable": true
                                }
                            }
                        }
                    }, val(extra, 'lifecycle.status', {})))),
                }
            },
            "secure": {
                "type": "nested",
                "configs": {},
                "childs": {
                    "keys": await schemas.universal.object(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "default": {
                                    "value": {},
                                    "enable": true
                                }
                            }
                        }
                    }, val(extra, 'secure.keys', {}))),
                    "id": await schemas.universal.mongoId(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "unique": true,
                                "immutable": true,
                                "required": {
                                    "value": true,
                                    "enable": true
                                },
                                'default': {
                                    "enable": true,
                                    "value": `() => new mdb.Types.ObjectId()`
                                }
                            }
                        }
                    }, val(extra, 'secure.id', {})))
                }
            },
            "draft": {
                "type": "nested",
                "configs": {},
                "childs": {
                    "status": (req, req.helpers.json.merge(await enums(req, ['onmiTree.draft.defaults'], ''), val(extra, 'schema.action', {}))),
                    "submittedAt": req.helpers.json.merge({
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
                    }, val(extra, 'draft.submittedAt', {})),
                    "submittedBy": await schemas.universal.mongoId(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "unique": false,
                                "required": {
                                    "value": false,
                                    "enable": false
                                },
                            }
                        }
                    }, val(extra, 'draft.submittedBy', {}))),
                    "submitterComment": await schemas.universal.text.title(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "required": {
                                    "enable": false
                                },
                                "minLength": {},
                                "maxLength": {
                                    "value": 2000,
                                }
                            }
                        }
                    }, val(extra, 'draft.submitterComment', {}))),
                    "approvedAt": req.helpers.json.merge({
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
                    }, val(extra, 'draft.submittedAt', {})),
                    "approvedBy": await schemas.universal.mongoId(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "unique": false,
                                "required": {
                                    "value": false,
                                    "enable": false
                                },
                            }
                        }
                    }, val(extra, 'draft.approvedBy', {}))),
                    "approverComment": await schemas.universal.text.title(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "required": {
                                    "enable": false
                                },
                                "minLength": {},
                                "maxLength": {
                                    "value": 2000,
                                }
                            }
                        }
                    }, val(extra, 'draft.approverComment', {}))),
                    "assignedAt": req.helpers.json.merge({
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
                    }, val(extra, 'draft.submittedAt', {})),
                    "assignerComment": await schemas.universal.text.title(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "required": {
                                    "enable": false
                                },
                                "minLength": {},
                                "maxLength": {
                                    "value": 2000,
                                }
                            }
                        }
                    }, val(extra, 'draft.assignerComment', {}))),
                    "assignedBy": await schemas.universal.mongoId(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "unique": false,
                                "required": {
                                    "value": false,
                                    "enable": false
                                },
                            }
                        }
                    }, val(extra, 'draft.assignedBy', {}))),
                    "assignedTo": req.helpers.json.merge({
                        "type": "arrayList",
                        "configs": {
                            "mongodb": {
                                type: `[{
                                    type:mdb.Types.ObjectId,
                                }]`,
                                "required": {
                                    "value": false,
                                    "enable": false,
                                },
                                "default": {
                                    "enable": true,
                                    "value": `[]`
                                },
                                "validate": `{
                                    validator(arr) {
                                        if (!Array.isArray(arr)){
                                            return false;
                                        }

                                        if(arr.length === 0 || arr.length <= 10){
                                            return true
                                        }

                                        return false;
                                    },
                                    message:"draft.linkTo must contain between 0 and 10 valid ObjectIds.",
                                }`
                            }
                        }
                    }, val(extra, 'draft.assignedTo', {})),
                    "assigneeComment": await schemas.universal.text.title(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "required": {
                                    "enable": false
                                },
                                "minLength": {},
                                "maxLength": {
                                    "value": 2000,
                                }
                            }
                        }
                    }, val(extra, 'draft.assigneeComment', {}))),
                    "name": await schemas.universal.text.title(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "required": {
                                    "enable": false
                                },
                                "minLength": {},
                                "maxLength": {
                                    "value": 50,
                                }
                            }
                        }
                    }, val(extra, 'draft.name', {}))),
                    "summary": await schemas.universal.text.title(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "required": {
                                    "enable": false
                                },
                                "minLength": {},
                                "maxLength": {
                                    "value": 250,
                                }
                            }
                        }
                    }, val(extra, 'draft.summary', {}))),
                    "description": await schemas.universal.text.title(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "required": {
                                    "enable": false
                                },
                                "minLength": {},
                                "maxLength": {
                                    "value": 2000,
                                }
                            }
                        }
                    }, val(extra, 'draft.description', {}))),
                    "details": await schemas.universal.object(req, req.helpers.json.merge({
                        "configs": {
                            "mongodb": {
                                "default": {
                                    "value": {},
                                    "enable": true
                                }
                            }
                        }
                    }, val(extra, 'draft.details', {})))
                }
            }
        }
    }

    if (isobj) {
        return req.helpers.json.merge(rval, extra);
    } else {
        return rval;
    }
}

exports.get = get;