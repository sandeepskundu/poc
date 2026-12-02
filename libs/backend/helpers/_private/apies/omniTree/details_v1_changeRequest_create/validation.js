const validate = require('./../validation');
const validation = process.aioBeLibs('helpers/_private/utils/validations');

module.exports = async (req, routeConf, globalConf) => {
    return {
        "request": {
            "methods": {
                "post": await validation.build(req, 'request.methods.post')
            }
        },
        "validation": {
            "params": {},
            "body": {
                "description": await validate.description(req, {}),
                "nodeId": await validation.build(req, 'universal.mongoId'),
                "versionTag":req.helpers.json.merge(await validation.build(req, 'universal.text.title', {
                    "checks": {
                        "minlength": {
                            "value":6
                        },
                        "maxlength": {
                            "value":20
                        },
                        "required": {
                            "value": "required"
                        }
                    }
                }), {})
            }
        }
    }
}