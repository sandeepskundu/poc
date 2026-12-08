const helpers = require('./../helpers');
const mongodb = process.aioBeLibs('helpers/_private/mongodb');
const constants = process.aioBeLibs('helpers/_private/constants');

const messages = {
    invalidDependsOnId: "Please provide valid id."
}

let markValid = async (val, valid, message, req, res) => {
    return {
        value: val,
        valid: valid,
        error: !valid,
        message: (valid ? '' : message)
    }
}

let validateId = async (val, req, res) => {
    return (val && req.helpers.data.type.is(val, 'string') && val.length === 24);
}

const dependsOn = async (payload, req, res) => {
    let errorMsg = messages.invalidDependsOnId;
    let rval = {
        valid: true,
    };

    let depOn = req.helpers.json.get(payload, 'dependsOn', '');

    if (depOn) {
        if (req.helpers.data.type.is(depOn, 'string')) {
            rval.data = await markValid(depOn, await validateId(depOn, req, res), errorMsg, req, res);
            rval.valid = rval.data.valid;
        }

        if (req.helpers.data.type.is(depOn, 'list')) {
            rval.data = rval.data || [];

            for (let a of depOn) {
                let d = await markValid(a, await validateId(a, req, res), errorMsg, req, res);

                if (rval.valid && !d.valid) {
                    rval.valid = false;
                }

                rval.data.push(d);
            }
        }
    }

    return rval;
}

const init = async (req, res, next) => {
    let payload = req.helpers.json.get(req, 'body.data', {});
    let releaseId = req.helpers.json.get(payload, 'release.id', '');

    let data = {
        title: req.helpers.json.get(payload, 'title', ''),
        summary: req.helpers.json.get(payload, 'summary', ''),
        description: req.helpers.json.get(payload, 'description', ''),
        risk: {
            level: req.helpers.json.get(payload, 'risk.level', '')
        },
        service: {
            name: req.helpers.json.get(payload, 'service.name', '')
        },
        rollback: {
            plan: req.helpers.json.get(payload, 'rollback.plan', '')
        }
    };

    if (releaseId) {
        data = req.helpers.json.set(data, 'release.id', releaseId);
    }

    let depOn = await dependsOn(payload, req, res);

    if (depOn.valid) {
            data.dependsOn = req.helpers.json.get(payload, 'dependsOn', '');
        let enums = await constants(req, {});
        let crId = req.helpers.json.get(req, 'params.id', '');
        let model = req.helpers.json.get(req, 'runtime.model.instance');
        let mconfig = req.helpers.json.get(req, 'runtime.model.config', {});
        let qpObj = await req.helpers.mongoose.query.build(mconfig, model, {}, {}, req, res, next);

        if (qpObj.valid) {
            let docs = await mongodb.query.find.getDocByQuery(qpObj.data, mconfig, model, req, res, next);
            let doc = req.helpers.json.get(docs, 'data.result.0');

            if(doc){
                    data._id = String(doc._id);
                let cr = req.helpers.json.lean(doc);
                let devFields = ['rollback', 'risk'];
                let groomingFields = ['title', 'summary', 'description', 'service'];

                if(cr.frozen?.release || cr.phase === enums.cr.phases.map.freezeAndRelease){
                    return req.helpers.express.response.getRespByCode(400, req, res, next, {
                        error: {
                            "rcode": "",
                            "description": "Cannot edit CR while it is release-frozen or deployed"
                        }
                    });
                }

                if (cr.frozen?.grooming && groomingFields.some((f) => data[f] !== undefined)) {
                    return req.helpers.express.response.getRespByCode(400, req, res, next, {
                        error: {
                            "rcode":"",
                            "description":"Grooming fields (title, summary, description, service) are frozen"
                        }
                    });
                }

                if(cr.frozen?.development && devFields.some((f) => payload[f] !== undefined)){
                    return req.helpers.express.response.getRespByCode(400, req, res, next, {
                        error: {
                            "rcode":"",
                            "description":"Development fields (rollback, risk) are frozen"
                        }
                    });
                }

                if(data.dependsOn){
                    let dv = await helpers.validate.dependsOn(data.dependsOn, crId, model, mconfig, req, res);

                    if(!dv.valid){
                        return dv;
                    }else{    
                        data.dependsOn = dv.data;
                    }
                }else{
                    delete data.dependsOn;
                }

                try {
                    let rv = await mongodb.query.update.byId([data], false, req, false, res, next);

                    if(rv.valid){
                        return req.helpers.express.response.getRespByCode(200, req, res, next, {
                            data:req.helpers.mongoose.docHelpers.transform.start(req.helpers.json.merge(req.helpers.json.lean(doc), req.helpers.json.lean(req.helpers.json.get(rv, 'data.0', {}))),
                                {},
                                mconfig,
                                model,
                                req,
                                res
                            )
                        });
                    };

                    return rv;
                } catch (err) {
                    let doc = await mongodb.query.utils.errorMap({ doc: data, error: err }, req, mconfig);
                    return req.helpers.express.response.getRespByCode(400, req, res, next, {
                        data: req.helpers.mongoose.docHelpers.transform.start(doc, {}, mconfig, model, req, res)
                    });
                }
            }else{
                return req.helpers.express.response.noResult(req, res, next, {});
            }
        } else {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {});
        }
    } else {
        return req.helpers.express.response.getRespByCode(400, req, res, next, {
            data: {
                body: {
                    dependsOn: depOn.data
                }
            }
        });
    }
}

exports.init = init;