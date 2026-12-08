const dependsOn = async (dependsOn = [], selfId = null, model, mconfig, req, res, next) => {
    let ids = [];

    if (dependsOn && req.helpers.data.type.is(dependsOn, 'list')) {
        ids = dependsOn;
    }

    if (dependsOn && req.helpers.data.type.is(dependsOn, 'string')) {
        ids = [dependsOn];
    }

    if (ids.length) {
            ids = req.helpers.array.removeDuplicate(ids);
        let uniques = [...new Set(ids.map(String))];

        if (selfId && uniques.includes(String(selfId))) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    "rcode": "",
                    "description": "A CR cannot depend on itself"
                }
            });
        }

        let existing = await model.find({_id:{$in:uniques}}).select('_id');

        if (existing.length !== uniques.length) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    "rcode": "",
                    "description": "One or more dependsOn CR do not exist"
                }
            });
        }

        return {
            valid:true,
            data:uniques
        }
    }

    return {
        data:[],
        valid: true
    }
}

exports.dependsOn = dependsOn;