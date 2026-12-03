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

const isMapIdValid = async (model, mapId, deleted, req, res, next) => {
    if (mapId) {
        let qp = { _id: mapId }

        if (typeof deleted != undefined) {
            qp._deleted = deleted;
        }

        return await model.findOne(qp);
    } else {
        return true;
    }
}

const init = async (req, res, next) => {
    let id = req.helpers.json.get(req, 'params.id', '');
    let crId = req.helpers.json.get(req, 'body.data.crId', '');
    let mapId = req.helpers.json.get(req, 'body.data.mapId', '');
    let mconfig = req.helpers.json.get(req, 'runtime.model.config', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance', false);

    if (id === mapId) {
        return req.helpers.express.response.getRespByCode(400, req, res, next, {
            error: {
                description: "Id and mapId can have same value to move the selected item."
            }
        });
    }

    if (id) {
        let doc = await isIdValid(model, id, 0, req, res, next);

        if (doc) {
            let crChecks = await helpers.changeRequest.validateDoc(crId, doc, req, res, next, {});

            if(crChecks.valid) {
                let mapDoc = await isMapIdValid(model, mapId, 0, req, res, next);

                if (!mapDoc) {
                    return req.helpers.express.response.getRespByCode(400, req, res, next, {
                        error: {
                            description: "Invalid Map ID. Please check the ID and try again."
                        },
                    });
                }

                let mapCrChecks = await helpers.changeRequest.validateMapDoc(crId, mapDoc, req, res, next, {});

                if(!mapCrChecks.valid){
                    return mapCrChecks
                }
                

                let updates = req.helpers.json.merge({
                    mapId: (mapId ? String(mapId) : null),
                    crId: crId ? String(crId) : String(doc.crId)
                }, req.helpers.mongoose.docHelpers.runtime.parse(doc, mconfig, req, res, next))

                try {
                    let rv = await model.findByIdAndUpdate(id, { $set: await req.helpers.json.toDotPaths(updates) }, {
                        new: true,
                        runValidators: true
                    });

                    treeAudit.log.create.init(rv._id, 'MOVE', doc, rv, req, res, true)

                    rv = await req.helpers.mongoose.docHelpers.addRuntime(rv, mconfig, model, req, res);

                    return req.helpers.express.response.getRespByCode(200, req, res, next, {
                        data: req.helpers.json.lean(rv)
                    });
                } catch (err) {
                    let emap = await mongodb.query.utils.errorMap([{ doc: doc, error: err }], req, mconfig)

                    return req.helpers.express.response.getRespByCode(400, req, res, next, {
                        data: req.helpers.json.merge(req.helpers.json.lean(doc), req.helpers.json.get(emap, id, {}))
                    });
                }
            }

            return crChecks;
        } else {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    description: "Invalid id. Please check the ID and try again."
                },
            });
        }
    }

    return req.helpers.express.response.getRespByCode(400, req, res, next, {});
}

exports.init = init;