const helpers = process.aioBeLibs('helpers/_private/helpers/omniTree');

const init = async (req, res, next) => {
    let mapId = req.helpers.json.get(req, 'body.data.mapId', '');
    let model = req.helpers.json.get(req, 'runtime.model.instance', false)
    let rval = {
        valid:true
    }

    if(mapId){
            rval = await helpers.chain.getParents(req, res, mapId, 'write', {checkPermission:true});
        let doc = await model.findById(mapId);
        let crId = req.helpers.json.get(req, 'body.data.crId', '');

        if (!doc || doc._deleted === 1) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                "status": {},
                "error": {
                    "description": `MapId is not valid.`
                }
            });
        }

        let crChecks = await helpers.changeRequest.validateMapDoc(crId, doc, req, res, next, {});

        if(!crChecks.valid){
            return crChecks;
        }
    }

    if(rval.valid){
        return await req.helpers.mongoose.actions.types.insert.start(model, req, res, next);
    }else{
        return rval;
    }
}

exports.init = init;