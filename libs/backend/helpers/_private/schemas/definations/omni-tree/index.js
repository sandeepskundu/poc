const meta = require('./meta');
const utils = process.aioBeLibs('helpers/_private/utils');

const get = async (name, schemas, req, extra) => {
    if(name){
        const val = req.helpers.json.val;
        const isobj = req.helpers.data.type.is(extra, 'object')
        const rval = {
            "collection":{
                "name":name
            },
            "schema":{
                "meta":await meta.get(schemas, req, req.helpers.json.get(extra, 'meta', {})),
                "value":await schemas.universal.mixed(req, req.helpers.json.merge({
                    "configs":{
                        "mongodb":{
                            "default": {
                                "value":null,
                                "enable":true
                            }
                        }
                    }
                }, val(extra, 'schema.value', {}))),
                "details":await schemas.universal.object(req, req.helpers.json.merge({
                    "configs":{
                        "mongodb":{
                            "default": {
                                "value":{},
                                "enable":true
                            }
                        }
                    }
                }, val(extra, 'schema.details', {}))),
                "crId":await schemas.universal.mongoId(req, req.helpers.json.merge({ // Change request ID.
                    "configs":{
                        "mongodb":{
                            "unique":false,
                            "required": {
                                "enable":true
                            }
                        }
                    }
                }, val(extra, 'schema.crId', {}))),
                "mapId":await schemas.universal.mongoId(req, req.helpers.json.merge({
                    "configs":{
                        "mongodb":{
                            "unique":false,
                            "default": {
                                "value":null,
                                "enable":true
                            },
                            "required": {
                                "enable":false
                            }
                        }
                    }
                }, val(extra, 'schema.mapId', {}))),
                "key":await schemas.universal.string.key(req, req.helpers.json.merge({
                    "configs":{
                        "mongodb":{
                            "required": {
                                "enable":true
                            },
                            "match":{
                                "enable":true,
                                "value":utils.regex.string.key.value
                            }
                        }
                    }
                }, val(extra, 'schema.key', {}))),
                "name":await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs":{
                        "mongodb":{
                            "required": {
                                "enable":true
                            },
                            "minLength":{},
                            "maxLength":{
                                "value":50,
                            }
                        }
                    }
                }, val(extra, 'schema.name', {}))),
                "summary":await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs":{
                        "mongodb":{
                            "required": {
                                "enable":true
                            },
                            "minLength":{},
                            "maxLength":{
                                "value":250,
                            }
                        }
                    }
                }, val(extra, 'schema.summary', {}))),
                "description":await schemas.universal.text.title(req, req.helpers.json.merge({
                    "configs":{
                        "mongodb":{
                            "required": {
                                "enable":true
                            },
                            "minLength":{},
                            "maxLength":{
                                "value":2000,
                            }
                        }
                    }
                }, val(extra, 'schema.description', {}))),
                "keyHash":await schemas.universal.hashId(req, val(extra, 'schema.keyHash', {})),
                "nameHash":await schemas.universal.hashId(req, val(extra, 'schema.nameHash', {})),
            }
        };

        if(isobj){
            return req.helpers.json.merge(rval, extra);
        }else{
            return rval;
        }
    }else{
        return false
    }
}

exports.get = get;