const mongodb = process.aioBeLibs('helpers/_private/mongodb');
const helpers = process.aioBeLibs('helpers/_private/helpers/omniTree');
const treeAudit = process.aioBeLibs('helpers/_private/middlewares/omniTreeAudit');

const isIdValid = async (model, id, deleted, req, res, next) => {
    if (id) {
        let qp = { _id: id };

        if (typeof deleted != undefined) {
            qp._deleted = deleted;
        }

        return await model.findOne(qp);
    }

    return false;
}

const init = async (req, res, next) => {
    let nodeId = req.helpers.json.get(req, 'body.data.nodeId', '');
    let auditId = req.helpers.json.get(req, 'body.data.auditId', '');
    let mconfig = req.helpers.json.get(req, 'runtime.model.config', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance', false);
    let doc = await isIdValid(model, nodeId, 0, req, res, next);

    if (doc) {
        let auditModel = await treeAudit.helpers.getModel(req, res);
        let auditDoc = await mongodb.query.find.getDocByQuery({ nodeId: nodeId, _id: auditId }, mconfig, auditModel, req, res, next);
            auditDoc = req.helpers.json.get(auditDoc, 'data.result.0', false);

        if (auditDoc) {
            let audit = req.helpers.json.lean(auditDoc);
            let prev = req.helpers.json.get(audit, 'previous');

            if (prev) {
                try {
                    let curr = await model.findByIdAndUpdate(nodeId, { $set: prev }, {
                        new: true,
                        runValidators: true
                    });

                    curr = await req.helpers.mongoose.docHelpers.addRuntime(curr, mconfig, model, req, res);

                    return req.helpers.express.response.getRespByCode(200, req, res, next, {
                        data: req.helpers.json.lean(curr)
                    });
                } catch (err) {
                    let emap = await mongodb.query.utils.errorMap([{ doc: doc, error: err }], req, mconfig)

                    return req.helpers.express.response.getRespByCode(400, req, res, next, {
                        data:req.helpers.json.merge(req.helpers.json.lean(doc), req.helpers.json.get(emap, id, {}))
                    });
                }
            }

            return req.helpers.express.response.noResult(req, res, next, {
                "error": {
                    "description": "Target audit has no previous state."
                }
            });
        };

        return req.helpers.express.response.noResult(req, res, next, {
            "error": {
                "description": "Target audit snapshot not found."
            }
        });
    }

    return req.helpers.express.response.noResult(req, res, next, {
        "error": {
            "description": "Item not found."
        }
    });
}

exports.init = init;