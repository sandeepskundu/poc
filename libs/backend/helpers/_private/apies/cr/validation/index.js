const utils = process.aioBeLibs('helpers/_private/utils');
const messages = process.aioBeLibs('helpers/_private/utils/messages');
const validation = process.aioBeLibs('helpers/_private/utils/validations');

const mapId = async (req, extra) => {
    return req.helpers.json.merge(await validation.build(req, 'universal.mongoId', {
        "checks": {
            "required": {
                "value": "optional"
            }
        }
    }), (extra || {}))
}

const crId = async (req, extra) => {
    return req.helpers.json.merge(await validation.build(req, 'universal.mongoId', {
        "checks": {
            "required": {
                "value": "required"
            }
        }
    }), (extra || {}))
}

const code = async (req, extra) => {
    return req.helpers.json.merge(await validation.build(req, 'universal.text.key', {
        "checks": {
            "minlength": {
                "value": 4
            },
            "maxlength": {
                "value": 100
            },
            "required": {
                "value": "required"
            }
        }
    }), (extra || {}))
}

const details = async (req, extra) => {
    return req.helpers.json.merge(await validation.build(req, 'universal.object', {
        "checks": {
            "required": {
                "value": "optional"
            }
        }
    }), (extra || {}))
}

const value = async (req, extra) => {
    return req.helpers.json.merge(await validation.build(req, 'universal.require', {
        "checks": {
            "required": {
                "value": "optional"
            }
        }
    }), (extra || {}))
}

//exports.code = code;

const title = async (req, extra) => {
    return req.helpers.json.merge(await validation.build(req, 'universal.text.title', {
        "checks": {
            "minlength": {
                "value": 2
            },
            "maxlength": {
                "value": 100
            },
            "required": {
                "value": "required"
            }
        }
    }), (extra || {}))
}

const summary = async (req, extra) => {
    return req.helpers.json.merge(await validation.build(req, 'universal.text.title', {
        "checks": {
            "minlength": {
                "value": 4
            },
            "maxlength": {
                "value": 250
            },
            "required": {
                "value": "required"
            }
        }
    }), (extra || {}))
}

const description = async (req, extra) => {
    return req.helpers.json.merge(await validation.build(req, 'universal.text.title', {
        "checks": {
            "minlength": {
                "value": 4
            },
            "maxlength": {
                "value": 2000
            },
            "required": {
                "value": "required"
            }
        }
    }), (extra || {}))
}

const rollback = {
    plan: async (req, extra) => {
        return req.helpers.json.merge(await validation.build(req, 'universal.text.title', {
            "checks": {
                "minlength": {
                    "value": 4
                },
                "maxlength": {
                    "value": 10000
                },
                "required": {
                    "value": "required"
                }
            }
        }), (extra || {}))
    }
}

const service = {
    name: async (req, extra) => {
        return req.helpers.json.merge(await validation.build(req, 'universal.text.title', {
            "checks": {
                "minlength": {
                    "value": 4
                },
                "maxlength": {
                    "value": 100
                },
                "required": {
                    "value": "required"
                }
            }
        }), (extra || {}))
    }
}

const risk = {
    level: async (req, extra) => {
        return req.helpers.json.merge(await validation.build(req, 'universal.enums', {
            "checks": {
                "required": {
                    "value": "required"
                },
                "regex": {
                    "value": await req.helpers.enums.builder.async.init(req, ['cr.riskLevel.list'], { node: 'id', regex: true })
                }
            }
        }), (extra || {}))
    }
}

const phase = async (req, extra) => {
    return req.helpers.json.merge(await validation.build(req, 'universal.enums', {
        "checks": {
            "required": {
                "value": "required"
            },
            "regex": {
                "value": await req.helpers.enums.builder.async.init(req, ['cr.phases.list'], { node: 'id', regex: true })
            }
        }
    }), (extra || {}));
}

const status = async (req, extra) => {
    return req.helpers.json.merge(await validation.build(req, 'universal.enums', {
        "checks": {
            "required": {
                "value": "required"
            },
            "regex": {
                "value": await req.helpers.enums.builder.async.init(req, ['cr.subStatus.list'], { node: 'id', regex: true })
            }
        }
    }), (extra || {}));
}

const assignee = {
    phaseRole: async (req, extra) => {
        return req.helpers.json.merge(await validation.build(req, 'universal.enums', {
            "checks": {
                "required": {
                    "value": "required"
                },
                "regex": {
                    "value": await req.helpers.enums.builder.async.init(req, ['cr.assignePhaseRole.list'], { node: 'id', regex: true })
                }
            }
        }), (extra || {}))
    },
    comment: async (req, extra) => {
        return req.helpers.json.merge(await validation.build(req, 'universal.text.title', {
            "checks": {
                "minlength": {
                    "value": 4
                },
                "maxlength": {
                    "value": 2000
                },
                "required": {
                    "value": "required"
                }
            }
        }), (extra || {}))
    }
}

const approval = {
    stage: async (req, extra) => {
        return req.helpers.json.merge(await validation.build(req, 'universal.enums', {
            "checks": {
                "required": {
                    "value": "required"
                },
                "regex": {
                    "value": await req.helpers.enums.builder.async.init(req, ['cr.approvalStages.list'], { node: 'id', regex: true })
                }
            }
        }), (extra || {}))
    },
    status: async (req, extra) => {
        return req.helpers.json.merge(await validation.build(req, 'universal.enums', {
            "checks": {
                "required": {
                    "value": "required"
                },
                "regex": {
                    "value": await req.helpers.enums.builder.async.init(req, ['cr.approvalDecision.list'], { node: 'id', regex: true })
                }
            }
        }), (extra || {}))
    },
    comment: async (req, extra) => {
        return req.helpers.json.merge(await validation.build(req, 'universal.text.title', {
            "checks": {
                "minlength": {
                    "value": 4
                },
                "maxlength": {
                    "value":5000
                },
                "required": {
                    "value": "required"
                }
            }
        }), (extra || {}))
    }
}

exports.risk = risk;
exports.title = title;
exports.phase = phase;
exports.status = status;
exports.service = service;
exports.summary = summary;
exports.approval = approval;
exports.assignee = assignee;
exports.rollback = rollback;
exports.description = description;
exports.compile = require('./compile');