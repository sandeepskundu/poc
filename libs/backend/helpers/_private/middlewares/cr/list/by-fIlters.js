const mongodb = process.aioBeLibs('helpers/_private/mongodb');
const constants = process.aioBeLibs('helpers/_private/constants');
const iCounter = process.aioBeLibs('helpers/_private/index-counter');
const helpers = process.aioBeLibs('helpers/_private/helpers/omniTree');
const omniTreeAudit = process.aioBeLibs('helpers/_private/middlewares/omniTreeAudit');

const init = async (req, res, next) => {
    let data = req.helpers.json.get(req, 'body.data', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance');
    let mconfig = req.helpers.json.get(req, 'runtime.model.config', {})
    let qpObj = await req.helpers.mongoose.query.build(mconfig, model, {}, data, req, res, next);

    if(qpObj.valid){
        return await mongodb.query.find.getDocByQuery(qpObj.data, mconfig, model, req, res, next);
    }else{
        return req.helpers.express.response.getRespByCode(400, req, res, next, {});
    }
}

exports.init = init;