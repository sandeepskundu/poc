const validate = require('./../validation');
const validation = process.aioBeLibs('helpers/_private/utils/validations');

module.exports = async (req, routeConf, globalConf) => {
    return {
        "request": {
            "body": await validation.build(req, 'request.body.object'),
            "methods": {
                "post": await validation.build(req, 'request.methods.post')
            }
        },
        "validation": {
            "params": {
                "id": await validation.build(req, 'universal.mongoId')
            },
            "body": await validate.compile.body({
                "draft.status":req.helpers.json.merge(await validation.build(req, 'universal.text.key'), {
                    "checks": {
                        "required": {
                            "value":"required"
                        }
                    }
                }),
                "draft.comment":req.helpers.json.merge(await validate.description(req, {}), {
                    "checks": {
                        "required": {
                            "value":"required"
                        }
                    }
                })
            }, req, routeConf, globalConf)
        }
    }
}