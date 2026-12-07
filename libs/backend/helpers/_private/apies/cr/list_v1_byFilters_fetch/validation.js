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
                "post":await validation.build(req, 'request.methods.post')
            }
        },
        "validation":{
            "params":{
                "id":await validation.build(req, 'universal.mongoId', await required(req, routeConf, globalConf))
            },
            "body":await validate.compile.body({
                "phase":await validate.phase(req, await required(req, routeConf, globalConf)),
                "status":await validate.status(req, await required(req, routeConf, globalConf)),
                "risk.level":await validate.risk.level(req, await required(req, routeConf, globalConf)),
                "service.name":await validate.service.name(req, await required(req, routeConf, globalConf)),
                "release.id":await validation.build(req, 'universal.mongoId', await required(req, routeConf, globalConf)),
                "assignees.userId":await validation.build(req, 'universal.mongoId', await required(req, routeConf, globalConf))
            }, req, routeConf, globalConf)
        }
    }
}