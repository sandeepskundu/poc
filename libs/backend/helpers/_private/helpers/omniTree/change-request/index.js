const isValid = async (crId, doc, req, res, next, resp) => {
    if (crId) {
        let leanDoc = req.helpers.json.lean(doc);

        if (leanDoc.crId && leanDoc.crId != crId) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, req.helpers.json.merge({
                error: {
                    description: `Change for this item already done with other change request.`,
                    details: {
                        newCrId: crId,
                        oldCrId: leanDoc.crId
                    }
                },
            }, resp || {}));
        }
    }

    return {
        valid: true
    }
}

const validateMapDoc = async (crId, doc, req, res, next, resp) => {
    return await isValid(crId, doc, req, res, next, req.helpers.json.merge({
        error: {
            description: `Change for mapId already done with other change request.`,
        }
    }, (resp || {})))
}

const validateDoc = async (crId, doc, req, res, next, resp) => {
    return await isValid(crId, doc, req, res, next, resp);
}

const validateMapDocById = async (mapId, crId, deleted, req, res, next) => {
    if (mapId) {
        const qp = { _id: mapId };
        const model = req.helpers.json.get(req, 'runtime.model.instance', false);

        if (typeof deleted != undefined) {
            qp._deleted = deleted ? 1 : 0;
        }

        const mapDoc = await model.findOne(qp);

        if (mapDoc) {
            let mapValid = await isValid(crId, mapDoc, req, res, next, {});

            if (!mapValid.valid) {
                return {
                    error: true,
                    valid: false,
                    message: 'Change for mapId already done with other change request.'
                }
            }
        }
    }

    return {
        valid: true
    };
};

exports.isValid = isValid;
exports.validateDoc = validateDoc;
exports.validateMapDoc = validateMapDoc;
exports.validateMapDocById = validateMapDocById;