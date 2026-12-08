const mongodb = process.aioBeLibs('helpers/_private/mongodb');
const omniTreeAudit = process.aioBeLibs('helpers/_private/middlewares/omniTreeAudit');

const deduplicate = async (list, req, res, next) => {
    let result = [];
    let seen = new Set();
    let ad = req.helpers.session.auth.authDetails(req, res);

    for (const a of list) {
        const key = `${a.userId}:${a.phaseRole}`;

        if (seen.has(key)) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    "rcode": "",
                    "description": `Duplicate assignee for user ${a.userId} in role ${a.phaseRole}`
                }
            });
        };

        seen.add(key);
        result.push({
            userId: a.userId,
            phaseRole: a.phaseRole,
            comment: a.comment || '',
            isPrimary: Boolean(a.isPrimary),
            assigned: {
                by: ad.userId || null,
                at: new Date()
            }
        });
    };

    return {
        valid: true,
        data: result
    };
}

const init = async (req, res, next) => {
    let payload = req.helpers.json.get(req, 'body.data', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance');
    let mconfig = req.helpers.json.get(req, 'runtime.model.config', {});
    let qpObj = await req.helpers.mongoose.query.build(mconfig, model, {}, {}, req, res, next);

    if (qpObj.valid) {
        let docs = await mongodb.query.find.getDocByQuery(qpObj.data, mconfig, model, req, res, next);
        let doc = req.helpers.json.get(docs, 'data.result.0');

        if (doc) {
            let assign = await deduplicate(payload, req, res, next);

            if (assign.valid) {
                doc.assignees = assign.data;
            }

            try {
                let prev = {...doc};
                await doc.save();
                omniTreeAudit.log.create.init(doc._id, 'UPDATE', prev._doc || null, doc, req, res)
                return req.helpers.express.response.getRespByCode(200, req, res, next, {
                    data:req.helpers.json.lean(doc)
                });
            } catch (err) {
                let rv = await mongodb.query.utils.errorMap({doc: doc, error: err}, req, mconfig);
                return req.helpers.express.response.getRespByCode(400, req, res, next, {
                    data:req.helpers.mongoose.docHelpers.transform.start(rv, {}, mconfig, model, req, res)
                });
            }
        } else {
            return req.helpers.express.response.noResult(req, res, next, {});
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