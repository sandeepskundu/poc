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

const timeline = async (schemas, req, extra) => {
    const get = async (name) => {
        return req.helpers.json.merge({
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
                }, req.helpers.json.val(extra, `schema.timeline.childs.${name}.schema.by`, {}))),

                "at": req.helpers.json.merge({
                    "type": `date`,
                    "configs": {
                        "mongodb": {
                            "default": {
                                "enable": true,
                                "value": null
                            }
                        }
                    }
                }, req.helpers.json.val(extra, `schema.timeline.childs.${name}.schema.at`, {}))
            }
        }, req.helpers.json.val(extra, `schema.timeline.childs.${name}`, {}))
    }

    return req.helpers.json.merge({
        submitted: await get('submitted'),
        groomingApproved: await get('groomingApproved'),
        devScheduled: await get('devScheduled'),
        devStarted: await get('devStarted'),
        devCompleted: await get('devCompleted'),
        qaAssigned: await get('qaAssigned'),
        qaStarted: await get('qaStarted'),
        qaVerified: await get('qaVerified'),
        boardApproved: await get('boardApproved'),
        frozen: await get('frozen'),
        clubbed: await get('clubbed'),
        deployed: await get('deployed')
    }, req.helpers.json.val(extra, 'schema.timeline.childs', {}));
}

const approvals = async (schemas, req, extra) => {
    return req.helpers.json.merge({
        "order": await schemas.universal.number.value(req, req.helpers.json.merge({
            "configs": {
                "mongodb": {
                    "required": {
                        "enable": true
                    },
                    "default": {
                        "enable": true
                    }
                }
            }
        }, req.helpers.json.val(extra, 'schema.approvals.childs.order', {}))),

        "comment": await schemas.universal.text.title(req, req.helpers.json.merge({
            "configs": {
                "mongodb": {
                    "required": {
                        "enable":false
                    },
                    "minLength": {},
                    "maxLength": {
                        "value": 5000
                    }
                }
            }
        }, req.helpers.json.val(extra, 'schema.approvals.childs.comment', {}))),

        "stage": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['cr.approvalStages.list'], '', {
            "configs": {
                "mongodb": {
                    "required": {
                        "enable": true
                    }
                }
            }
        }), req.helpers.json.val(extra, 'schema.approvals.childs.stage', {}))),

        "status": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['cr.approvalDecision.list'], 'cr.approvalDecision.map.pending', {
            "configs": {
                "mongodb": {
                    "required": {
                        "enable": true
                    }
                }
            }
        }), req.helpers.json.val(extra, 'schema.approvals.childs.status', {}))),

        "required": req.helpers.json.merge({
            "type": "nested",
            "schema": {
                "role": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['cr.roles.list'], '', {
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": false
                            },
                        }
                    }
                }), req.helpers.json.val(extra, 'schema.approvals.childs.required.schema.role', {})))
            }
        }, req.helpers.json.val(extra, 'schema.approvals.childs.required', {})),

        "updated": req.helpers.json.merge({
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
                }, req.helpers.json.val(extra, `schema.approvals.childs.updated.schema.by`, {}))),

                "at": req.helpers.json.merge({
                    "type": `date`,
                    "configs": {
                        "mongodb": {
                            "default": {
                                "enable": true,
                                "value": null
                            }
                        }
                    }
                }, req.helpers.json.val(extra, `schema.approvals.childs.updated.schema.at`, {}))
            }
        }, req.helpers.json.val(extra, 'schema.approvals.childs.updated', {})),

        "history": req.helpers.json.merge({
            "type": "list",
            "configs": {},
            "childs": {
                "status": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['cr.approvalDecision.list'], '', {
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": true
                            }
                        }
                    }
                }), req.helpers.json.val(extra, 'schema.approvals.childs.history.childs.status', {}))),
                "comment": await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": false
                            },
                            "minLength": {},
                            "maxLength": {
                                "value": 5000
                            }
                        }
                    }
                }, req.helpers.json.val(extra, 'schema.approvals.childs.history.childs.comment', {}))),
                "updated": req.helpers.json.merge({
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
                        }, req.helpers.json.val(extra, `schema.approvals.childs.history.childs.updated.schema.by`, {}))),

                        "at": req.helpers.json.merge({
                            "type": `date`,
                            "configs": {
                                "mongodb": {
                                    "default": {
                                        "enable": true,
                                        "value": `Date.now()`
                                    }
                                }
                            }
                        }, req.helpers.json.val(extra, `schema.approvals.childs.history.childs.updated.schema.at`, {}))
                    }
                }, req.helpers.json.val(extra, 'schema.approvals.childs.history.childs.updated', {})),
            },
        }, req.helpers.json.val(extra, 'schema.approvals.childs.history', {}))
    }, req.helpers.json.val(extra, 'schema.approvals.childs', {}));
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

                "summary": await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": true
                            },
                            "minLength": {},
                            "maxLength": {
                                "value": 250,
                            }
                        }
                    }
                }, val(extra, 'schema.summary', {}))),

                "description": await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": true
                            },
                            "minLength": {},
                            "maxLength": {
                                "value": 2000
                            }
                        }
                    }
                }, val(extra, 'schema.description', {}))),

                "reworkCount": await schemas.universal.number.value(req, req.helpers.json.merge({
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
                }, val(extra, 'schema.reworkCount', {}))),

                "service": req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "name": await schemas.universal.string.value(req, req.helpers.json.merge({
                            "configs": {
                                "mongodb": {
                                    "trim": true,
                                    "required": {
                                        "enable": true
                                    }
                                }
                            }
                        }, val(extra, 'schema.service.schema.name', {})))
                    }
                }, val(extra, 'schema.service', {})),

                "frozen": req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "qa": await schemas.universal.boolean(req, req.helpers.json.merge({}, val(extra, 'schema.frozen.schema.qa', {}))),
                        "release": await schemas.universal.boolean(req, req.helpers.json.merge({}, val(extra, 'schema.frozen.schema.release', {}))),
                        "grooming": await schemas.universal.boolean(req, req.helpers.json.merge({}, val(extra, 'schema.frozen.schema.grooming', {}))),
                        "development": await schemas.universal.boolean(req, req.helpers.json.merge({}, val(extra, 'schema.frozen.schema.development', {})))
                    }
                }, val(extra, 'schema.frozen', {})),

                "rollback": req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "plan": await schemas.universal.text.title(req, req.helpers.json.merge({
                            "configs": {
                                "mongodb": {
                                    "required": {
                                        "enable": true
                                    },
                                    "minLength": {},
                                    "maxLength": {
                                        "value": 10000
                                    }
                                }
                            }
                        }, val(extra, 'schema.rollback.schema.plan', {})))
                    }
                }, val(extra, 'schema.rollback', {})),

                "release": req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "id": await schemas.universal.string.key(req, req.helpers.json.merge({
                            "configs": {
                                "mongodb": {
                                    "unique": false,
                                    "required": {
                                        "enable": false
                                    }
                                }
                            }
                        }, val(extra, 'schema.release.schema.id', {})))
                    }
                }, val(extra, 'schema.release', {})),

                "risk": req.helpers.json.merge({
                    "type": "nested",
                    "schema": {
                        "level": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['cr.riskLevel.list'], 'cr.riskLevel.map.low', {
                            "configs": {
                                "mongodb": {
                                    "required": {
                                        "enable": false
                                    },
                                }
                            }
                        }), val(extra, 'schema.risk.schema.level', {})))
                    }
                }, val(extra, 'schema.risk', {})),

                "phase": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['cr.phases.list'], 'cr.phases.map.draftSubmitted', {
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": false
                            },
                        }
                    }
                }), val(extra, 'schema.risk.schema.level', {}))),

                "status": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['cr.subStatus.list'], 'cr.subStatus.map.byKey.draftCreated', {
                    "configs": {
                        "mongodb": {
                            "required": {
                                "enable": false
                            },
                        }
                    }
                }), val(extra, 'schema.risk.schema.level', {}))),

                "dependsOn": req.helpers.json.merge({
                    "type": "arrayList",
                    "configs": {
                        "mongodb": {
                            //ref: 'ChangeRequest'
                            "type": `[{type:mdb.Types.ObjectId}]`,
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

                                    if(arr.length === 0){
                                        return true
                                    }

                                    return false;
                                },
                                message:"",
                            }`
                        }
                    }
                }, val(extra, 'schema.dependsOn', {})),

                "assignees": req.helpers.json.merge({
                    "type": "list",
                    "configs": {},
                    "childs": {
                        "userId": await schemas.universal.mongoId(req, req.helpers.json.merge({
                            "configs": {
                                "mongodb": {
                                    //"ref":'User',
                                    "unique": false,
                                    "required": {
                                        "enable": false
                                    }
                                }
                            }
                        }, val(extra, 'schema.assignees.schema.userId', {}))),

                        "phaseRole": await schemas.universal.string.key(req, req.helpers.json.merge(await enums(req, ['cr.assignePhaseRole.list'], '', {
                            "configs": {
                                "mongodb": {
                                    "required": {
                                        "enable": false
                                    },
                                }
                            }
                        }), val(extra, 'schema.assignees.schema.phaseRole', {}))),

                        "isPrimary": await schemas.universal.boolean(req, req.helpers.json.merge({}, val(extra, 'schema.assignees.schema.isPrimary', {}))),

                        "comment": await schemas.universal.text.title(req, req.helpers.json.merge({
                            "configs": {
                                "mongodb": {
                                    "required": {
                                        "enable": true
                                    },
                                    "minLength": {},
                                    "maxLength": {
                                        "value": 2000
                                    }
                                }
                            }
                        }, val(extra, 'schema.assignees.schema.comment', {}))),

                        "assigned": req.helpers.json.merge({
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
                                }, val(extra, 'schema.assignees.schema.assigned.schema.by', {}))),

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
                                }, val(extra, 'schema.assignees.schema.assigned.schema.at', {}))
                            },
                        }, val(extra, 'schema.assignees.schema.assigned', {}))
                    }
                }, val(extra, 'schema.assignees', {})),

                "timeline": req.helpers.json.merge({
                    "type": "list",
                    "configs": {},
                    "childs": await timeline(schemas, req, extra)
                }, val(extra, 'schema.timeline', {})),

                "approvals": req.helpers.json.merge({
                    "type": "list",
                    "configs": {},
                    "childs": await approvals(schemas, req, extra)
                }, val(extra, 'schema.approvals', {})),

                "createdBy": await schemas.universal.mongoId(req, req.helpers.json.merge({
                    "configs": {
                        "mongodb": {
                            //"ref":'User',
                            "unique": false,
                            "required": {
                                "enable": true
                            }
                        }
                    }
                }, val(extra, `schema.createdBy`, {})))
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
// changeRequestSchema.index({ phase: 1, status: 1, 'service.name': 1 });
// changeRequestSchema.index({ 'release.id': 1 });
// changeRequestSchema.index({ dependsOn: 1 });
// changeRequestSchema.index({ 'assignees.userId': 1, 'assignees.phaseRole': 1 });
// changeRequestSchema.index({ 'approvals.stage': 1, 'approvals.status': 1 });

exports.get = get;