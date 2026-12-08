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
                "dependsOn":{},
                "title":await validate.title(req, await required(req, routeConf, globalConf)),
                "summary":await validate.summary(req, await required(req, routeConf, globalConf)),
                "description":await validate.description(req, await required(req, routeConf, globalConf)),
                "risk.level":await validate.risk.level(req, await required(req, routeConf, globalConf)),
                "service.name":await validate.service.name(req, await required(req, routeConf, globalConf)),
                "rollback.plan":await validate.rollback.plan(req, await required(req, routeConf, globalConf)),
                "release.id":await validation.build(req, 'universal.mongoId', await required(req, routeConf, globalConf)),
            }
        }
    }
}