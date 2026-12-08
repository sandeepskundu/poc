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
            "methods":{
                "put":await validation.build(req, 'request.methods.put')
            }
        },
        "validation":{
            "params":{
                "id":await validation.build(req, 'universal.mongoId', await required(req, routeConf, globalConf, true))
            },
            "body":{
                "comment":await validate.assignee.comment(req, {}),
                "phaseRole":await validate.assignee.phaseRole(req, {}),
                "userId":await validation.build(req, 'universal.mongoId', {}),
                "isPrimary":await validation.build(req, 'universal.boolean', await required(req, routeConf, globalConf)),
            }
        }
    }
}