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
                "get":await validation.build(req, 'request.methods.get')
            }
        },
        "validation":{
            "params":{
                "id":await validation.build(req, 'universal.mongoId', await required(req, routeConf, globalConf, true))
            }
        }
    }
}