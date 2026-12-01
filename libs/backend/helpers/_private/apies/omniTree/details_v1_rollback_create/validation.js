const validate = require('./../validation');
const validation = process.aioBeLibs('helpers/_private/utils/validations');

module.exports = async (req, routeConf, globalConf) => {
    return {
        "request":{
            "methods":{
                "post":await validation.build(req, 'request.methods.post')
            }
        },
        "validation":{
            "params":{},
            "body":{
                "nodeId":await validation.build(req, 'universal.mongoId'),
                "auditId":await validation.build(req, 'universal.mongoId')
            }
        }
    }
}