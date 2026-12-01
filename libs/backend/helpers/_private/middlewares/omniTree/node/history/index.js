const mongodb = process.aioBeLibs('helpers/_private/mongodb');
const treeAudit = process.aioBeLibs('helpers/_private/middlewares/omniTreeAudit');

const byId = async (req, res, next) => {
    let id = req.helpers.json.get(req, 'params.id', '');
    let model = await treeAudit.helpers.getModel(req, res);
    let mconfig = req.helpers.json.get(req, 'runtime.model.config', {});
    
    return await mongodb.query.find.getDocByQuery({nodeId:id}, mconfig, model, req, res, next, {createdAt:-1});
}

exports.byId = byId;