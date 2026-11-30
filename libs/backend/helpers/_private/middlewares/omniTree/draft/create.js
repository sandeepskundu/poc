const helpers = process.aioBeLibs('helpers/_private/helpers/omniTree');

const isIdValid = async (model, id, deleted, req, res, next) => {
    if(id){
        let qp = {_id:id};

        if(typeof deleted != undefined){
            qp._deleted = deleted;
        }

        return await model.findOne(qp);
    }

    return false;
}

const init = async (req, res, next) => {
    let id = req.helpers.json.get(req, 'params.id', '');
    let data = req.helpers.json.get(req, 'body.data', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance', false);

    let doc = await isIdValid(model, id, 0, req, res, next);
   
    debugger;

    if(doc){
        doc = doc.toObject();
    }

    return req.helpers.express.response.noResult(req, res, next, {});

}

exports.init = init;