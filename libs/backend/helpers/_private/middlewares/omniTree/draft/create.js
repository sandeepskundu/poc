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
    let id = req.helpers.json.get(req, 'params.id', '');
    let data = req.helpers.json.get(req, 'body.data.draft', {});
    let mconfig = req.helpers.json.get(req, 'runtime.model.config', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance', false);
    let doc = await isIdValid(model, id, 0, req, res, next);

    if (doc) {
        let updates = req.helpers.json.copy(doc.toObject());
        let ad = req.helpers.session.auth.authDetails(req, res);
        let status = req.helpers.json.get(updates, '_meta.draft.status', '');
        let submittedBy = req.helpers.json.get(updates, '_meta.draft.submittedBy', '').toString();

        if ((status === 'APPROVAL_PENDING') && (submittedBy != ad.userId) && 1 === 2) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                "status": {},
                "error": {
                    "description":`Draft request for this item is already submitted by user. (${submittedBy})`
                }
            });
        } else {
            updates = await helpers.draft.create(updates, data, req, res, next);

            try {
                let curr = await model.findByIdAndUpdate(id, {$set:req.helpers.json.merge(await req.helpers.json.toDotPaths(updates), req.helpers.mongoose.docHelpers.runtime.parse(doc, mconfig, req, res, next)) }, {
                    new: true,
                    runValidators: true
                });

                curr = await req.helpers.mongoose.docHelpers.addRuntime(curr, mconfig, model, req, res);

                treeAudit.log.create.init(curr._id, 'DRAFT-SUBMIT', doc, curr, req, res, true);

                return req.helpers.express.response.getRespByCode(200, req, res, next, {
                    data:req.helpers.json.lean(curr)
                });
            } catch (err) {
                let emap = await mongodb.query.utils.errorMap([{ doc: doc, error: err }], req, mconfig)

                return req.helpers.express.response.getRespByCode(400, req, res, next, {
                    data:req.helpers.json.merge(req.helpers.json.lean(doc), req.helpers.json.get(emap, id, {}))
                });
            }
        }
    }

    return req.helpers.express.response.noResult(req, res, next, {});
}

exports.init = init;