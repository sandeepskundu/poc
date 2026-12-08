const validate = require('./../validation');
const validation = process.aioBeLibs('helpers/_private/utils/validations');

const required = async (req, routeConf, globalConf, required) => {
    return {
        "checks": {
            "required": {
                "value": (required?"required":"optional")
            }
        }
    }
}

module.exports = async (req, routeConf, globalConf) => {
    return {
        "request":{
            "body":await validation.build(req, 'request.body.object'),
            "methods":{
                "put":await validation.build(req, 'request.methods.put')
            }
        },
        "validation":{
            "params":{
                "id":await validation.build(req, 'universal.mongoId', await required(req, routeConf, globalConf, true))
            },
            "body":{
                //"comment":await validate.assignee.comment(req, {}),
                "targetPhase":await validate.phase(req, await required(req, routeConf, globalConf, true)),
                "targetStatus":await validate.status(req, await required(req, routeConf, globalConf, true))
            }
        }
    }
}