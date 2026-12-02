const access = require('./../access');

const getParents = async (req, res, mapId, mode = 'write', options = {checkPermission:false}, deleted) => {
    let cache = {};
    let chain = [];
    let model = req.helpers.json.get(req, 'runtime.model.instance', false)
    let modelName = req.helpers.json.get(req, 'runtime.model.config.name', '');
    let checkPermission = req.helpers.json.get(options, 'checkPermission', false);

    if (checkPermission && await access.isvalid(req, res, mapId, mode)) {
        return {
            valid: true
        };
    }

    if (!cache[mapId]) {
        const [result] = await model.aggregate([{
            $match: {
                _deleted:deleted?1:0,
                _id:new req.mdb.db.Types.ObjectId(mapId)
            }
        }, {
            $graphLookup: {
                maxDepth: 25,
                as:'parents',
                startWith: '$mapId',
                from: `${modelName}s`,
                connectToField: '_id',
                depthField: 'stepsUp',
                connectFromField: 'mapId'
            }
        }, {
            $addFields: {
                parents: {
                    $sortArray: {
                        input: '$parents',
                        sortBy: {
                            stepsUp: -1
                        }
                    }
                }
            }
        }, {
            $unset: 'parents.stepsUp'
        }]);

        if (result) {
            const { parents = [], ...currentNode } = result;
            chain = [...parents, currentNode];
        };
    }

    if (chain && chain.length > 0) {
        return {
            valid: true,
            data: chain
        }
    } else {
        return {
            valid: false
        }
    }
}

const getChilds = async (req, res, mapId, deleted, depthField) => {
    let cache = {};
    let chain = [];
    let config = req.helpers.json.get(req, 'runtime.model.config', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance', false)
    let modelName = req.helpers.json.get(req, 'runtime.model.config.name', '');
    let lookup =  {
        as:'childs',
        maxDepth:25,
        startWith:'$_id',
        from:`${modelName}s`,
        connectFromField:'_id',
        connectToField:'mapId',
        
    }

    if(depthField){
        lookup.depthField = (typeof depthField === 'string')?depthField:'relativeDepth';
    }

    const match = (() => {
        let rval = {
            _id:new req.mdb.db.Types.ObjectId(mapId)
        }

        if(deleted !== 'all'){
            rval._deleted = (deleted?1:0);
        }

        return rval;
    })();

    if (!cache[mapId]) {
        const [result] = await model.aggregate([{
            $match:match
        }, {
            $graphLookup:lookup
        }]);

        if (result) {
            const { childs, ...rootNode } = result;
            chain = [rootNode, ...childs];
        }
    }

    if (chain && chain.length > 0) {
        return {
            valid: true,
            data: chain
        }
    } else {
        return {
            valid: false
        }
    }
}

exports.getChilds = getChilds;
exports.getParents = getParents;