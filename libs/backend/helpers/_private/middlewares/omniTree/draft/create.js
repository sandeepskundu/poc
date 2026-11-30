const mongodb = process.aioBeLibs('helpers/_private/mongodb');
const helpers = process.aioBeLibs('helpers/_private/helpers/omniTree');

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
        updates = await helpers.draft.create(updates, data, req, res, next);

        try {
            let rv = await model.findByIdAndUpdate(id, { $set: req.helpers.json.merge(await req.helpers.json.toDotPaths(updates), req.helpers.mongoose.docHelpers.runtime.parse(doc, mconfig, req, res, next)) }, {
                new: true,
                runValidators: true
            });

            rv = await req.helpers.mongoose.docHelpers.addRuntime(rv, mconfig, model, req, res);

            return req.helpers.express.response.getRespByCode(200, req, res, next, {
                data: JSON.parse(JSON.stringify(rv))
            });
        } catch (err) {
            let emap = await mongodb.query.utils.errorMap([{ doc: doc, error: err }], req, mconfig)

            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                data: req.helpers.json.merge(JSON.parse(JSON.stringify(doc)), req.helpers.json.get(emap, id, {}))
            });
        }
    }

    return req.helpers.express.response.noResult(req, res, next, {});

}

exports.init = init;