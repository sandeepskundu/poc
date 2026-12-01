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
                "draft.assignedTo":req.helpers.json.merge(await validation.build(req, 'universal.mongoId'), {
                    "checks": {
                        "required": {
                            "value":"required"
                        }
                    }
                }),
                "draft.assignedRemove":req.helpers.json.merge(await validation.build(req, 'universal.mongoId'), {
                    "checks": {
                        "required": {
                            "value":"optional"
                        }
                    }
                })
            }, req, routeConf, globalConf)
        }
    }
}