const schema = {
    "title": true,
    "summary": true,
    "risk.level":true,
    "description":true,
    "service.name":true,
    "rollback.plan":true
}

const update = () => {
    return { ...schema, ...{} }
}

const get = async (req, extend) => {
    return req.helpers.json.merge({
        name: '',
        audit: {
            enable: true
        },
        pagination: {
            enable: true
        },
        response: {
            exclude: {
                enable: true,
                kies: {
                    ts:true,
                }
            },
        },
        valuemap: {},
        md5Hash: {},

        schema: {
            default: schema,
            update: update()
        },

        query: {
            byMerchantHash: {
                runtime: {},
                otherConfigs: {
                    doNotCheckQueryLength: true
                }
            },
            byId: {
                runtime: {
                    enable: true,
                    configs: {
                        query: {
                            0: {
                                cloumn: "_id",
                                value: {
                                    map: "id",
                                    from: "params"
                                },
                                operation: {
                                    eq: {
                                        enable: true,
                                        opType: "eq"
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },

        validation: {
            errors: {
                keyHash: {
                    mapTo: 'key',
                    messages: {
                        11000: 'Duplicate key is not allowed'
                    }
                },
            }
        },

        values: {
            onCreate: {
                default: {},
                exclude: {},
                hardcoded: {
                    'meta.lifecycle.status': 'CHANGED'
                },
            },
            onUpdate:{
                default: {},
                exclude: {},
                hardcoded: {
                    'meta.lifecycle.status': 'CR-RAISED'
                },
            }
        }
    }, extend || {});
};

const compile = async (req, routeConf, globalConf) => {
    let rval = await get(req, {});
    let rmodel = req.helpers.json.get(routeConf, 'model', {});
    let gmodel = req.helpers.json.get(globalConf, 'model', {});
        rval = req.helpers.json.merge(rval, gmodel);
        rval = req.helpers.json.merge(rval, rmodel);

    return rval;
};

exports.get = get;
exports.compile = compile;