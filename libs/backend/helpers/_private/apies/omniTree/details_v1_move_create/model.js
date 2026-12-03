const model = require('./../model')

module.exports = async (req, routeConf, globalConf) => {
    const mconf = await model.compile(req, routeConf, globalConf);

    return {
        name:req.helpers.json.val(mconf, 'name'),
        audit:req.helpers.json.val(mconf, 'audit', {}),
        query:req.helpers.json.val(mconf, 'query.byId'),
        response:req.helpers.json.val(mconf, 'response'),
        signature:req.helpers.json.val(mconf, 'signature'),
        validation:req.helpers.json.val(mconf, 'validation'),
        schema:req.helpers.json.val(mconf, 'schema.default'),
        values:req.helpers.json.val(mconf, 'values.onCreate', {}),
        md5Hash:{
            keyHash:req.helpers.json.val(mconf, 'md5Hash.moveKeyHash'),
            nameHash:req.helpers.json.val(mconf, 'md5Hash.moveNameHash'),
        }
    }
}