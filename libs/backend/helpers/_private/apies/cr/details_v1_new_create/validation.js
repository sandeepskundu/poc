const validate = require('./../validation');
const validation = process.aioBeLibs('helpers/_private/utils/validations');

module.exports = async (req, routeConf, globalConf) => {
    return {
        "request":{
            "body":await validation.build(req, 'request.body.object'),
            "methods":{
                "post":await validation.build(req, 'request.methods.post')
            }
        },
        "validation":{
            "body":await validate.compile.body({
                "title":await validate.title(req, {}),
                "summary":await validate.summary(req, {}),
                "description":await validate.description(req, {}),
                "risk.level":await validate.risk.level(req, {}),
                "service.name":await validate.service.name(req, {}),
                "rollback.plan":await validate.rollback.plan(req, {})
            }, req, routeConf, globalConf)
        }
    }
}