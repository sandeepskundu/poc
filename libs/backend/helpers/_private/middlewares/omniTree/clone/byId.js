const mongodb = process.aioBeLibs('helpers/_private/mongodb');
const helpers = process.aioBeLibs('helpers/_private/helpers/omniTree');

const isMapIdValid = async (model, mapId, deleted, req, res, next) => {
    if (mapId) {
        let qp = { _id: mapId }

        if (typeof deleted != undefined) {
            qp._deleted = deleted;
        }

        return await model.findOne(qp);
    } else {
        return true;
    }
}

const validateChangeRequest = async (docs, req, res, next) => {
    let rval = {
        valid:true,
        data:{
            body:[]
        }
    };

    for(let item of docs){
        let valid = true;
        let doc = req.helpers.json.lean(item);
        let docId = req.helpers.json.get(doc, '_id', '');
        let crId = req.helpers.json.get(doc, 'crId', '');
        let docMapId = req.helpers.json.get(doc, 'mapId', '');
        let mconfig = req.helpers.json.get(req, 'runtime.model.config', {});
        let model = req.helpers.json.get(req, 'runtime.model.instance', false);
        let getDocById = async (id) => { return await model.findOne({_id:id, _deleted:0})}

        let ndoc = await getDocById(docId);

        if(ndoc){
            let isvalid = await helpers.changeRequest.isValid(crId, ndoc, req, res, next);

            if(!isvalid.valid){
                valid = (valid?false:false)
                item.key = {
                    "error": true,
                    "valid": false,
                    "value": item.key ?? '',
                    "message":req.helpers.json.get(isvalid, 'error.description'),
                }
            }
        }

        if(docMapId){
            let nMapDoc = await getDocById(docMapId);

            if(nMapDoc){
                let isvalid = await helpers.changeRequest.validateMapDoc(crId, nMapDoc, req, res, next);

                if(!isvalid.valid){
                    valid = (valid?false:false);
                    item.mapId = {
                        "error": true,
                        "valid": false,
                        "value":item.mapId ?? '',
                        "message":req.helpers.json.get(isvalid, 'error.description'),
                    }
                }
            }
        }

        if(rval.valid && !valid){
            rval.valid = false;
        }

        item = req.helpers.mongoose.docHelpers.transform.start(item, {}, mconfig, model, req, res, next);
        rval.data.body.push(item);
    }

    return rval;
}

const init = async (req, res, next) => {
    let id = req.helpers.json.get(req, 'params.id', '');
    let mapId = req.helpers.json.get(req, 'body.data.mapId', '');
    let mconfig = req.helpers.json.get(req, 'runtime.model.config', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance', false);

    if (id === mapId) {
        return req.helpers.express.response.getRespByCode(400, req, res, next, {
            error: {
                description: "Id and mapId can have same value to move the selected item."
            }
        });
    }

    if (id) {
        let childs = await helpers.chain.getChilds(req, res, id, 0, 'relativeDepth');
            childs = req.helpers.json.get(childs, 'data', []);

        if (childs && childs.length > 0) {
            let mapDoc = await isMapIdValid(model, mapId, 0, req, res, next);

            if (!mapDoc) {
                return req.helpers.express.response.getRespByCode(400, req, res, next, {
                    error: {
                        description: "Invalid Map ID. Please check the ID and try again."
                    },
                });
            };

            let idsMap = new Map();
            let key = req.helpers.json.get(req, 'body.data.key', '');
            let crId = req.helpers.json.get(req, 'body.data.crId', '');
            let name = req.helpers.json.get(req, 'body.data.name', '');
            let sorted = [...childs].sort((a, b) => (a.relativeDepth ?? -1) - (b.relativeDepth ?? -1));

            for (const node of sorted) {
                idsMap.set(String(node._id), String(new req.mdb.db.Types.ObjectId()));
            }

            const docs = sorted.map((n) => {
                let pId = null;
                let d = req.helpers.json.lean(n);
                let isroot = String(n._id) === String(id);

                if (isroot) {
                    if (mapId) {
                        pId = mapId;
                    } else {
                        if (n.mapId) {
                            pId = idsMap.get(String(n.mapId))
                        }
                    }
                }else {
                    if (n.mapId) {
                        pId = idsMap.get(String(n.mapId))
                    }
                }

                return {...d, ...{
                    mapId:pId,
                    crId:crId || d.crId,
                    //meta: n.meta ?? null,
                    //value: n.value ?? null,
                    //details: n.details ?? {},
                    //summary: n.summary || '',
                    //description: n.description || '',
                    _id: String(idsMap.get(String(n._id))),
                    key: isroot && key ? key : isroot ? `${n.key}-copy` : n.key,
                    name: isroot && name ? name : isroot ? `${n.name} (Copy)` : n.name,
                }};
            });

            let validation = await validateChangeRequest(docs, req, res, next);

            if(!validation.valid){
                return req.helpers.express.response.getRespByCode(400, req, res, next, validation);
            }

            let saved = [];
            let rejected = [];
            let idsmap = {};
            let savedId = {};

            for(let a of docs){
                let d = req.helpers.json.lean(a);
                let id = req.helpers.json.get(d, '_id');
                    d = req.helpers.mongoose.docHelpers.runtime.parse(d, mconfig, req, res, next);
                    d._id = id;
                    idsmap[id] = d;

                try {
                    let doc = await model.insertOne(d);
                        savedId[id] = doc
                        saved.push({
                            doc:doc
                        })
                } catch (err) {
                    rejected.push({
                        doc:d,
                        error:err
                    })
                }
            }

            if(rejected && rejected.length > 0){
                let data = [];
                let slist = [];
                let errors = await mongodb.query.utils.errorMap(rejected, req, mconfig)

                for(const a of docs){
                    let item = {...a}
                    let id = String(item._id);

                    if(errors[id]){
                        item = req.helpers.json.merge(req.helpers.json.lean(item), req.helpers.json.get(errors, id, {}));
                    }

                    if(savedId[id]){
                        slist.push(id);
                    }

                    data.push(await req.helpers.mongoose.docHelpers.transform.start(item, {}, mconfig, model, req, res, next));
                }

                await mongodb.query.utils.deleteById(slist, model, true, req, res);
                return req.helpers.express.response.getRespByCode(400, req, res, next, {
                    data:data
                });
            }else{  
                let data = [];

                for(let a of saved){
                    let item = await req.helpers.mongoose.docHelpers.addRuntime(a.doc, mconfig, model, req, res);
                        data.push(item)
                }

                return req.helpers.express.response.getRespByCode(200, req, res, next, {
                    data:data
                });
            }
        } else {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    description: "Invalid id. Please check the ID and try again."
                },
            });
        }
    }

    return req.helpers.express.response.getRespByCode(400, req, res, next, {});
}

exports.init = init;