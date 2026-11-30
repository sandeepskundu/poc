const createValues = async (data, req, res, next) => {
    let ad = req.helpers.session.auth.authDetails(req, res);

    return {
        submittedBy:ad.userId,
        submittedAt:new Date(),
        status:'APPROVAL_PENDING',
        submitterComment:req.helpers.json.get(data, 'comment', '')
    }
};

const assignerValues =  async (data, req, res, next) => {
    let assignedTo = req.helpers.json.get(data, 'assignedTo', '');

    if(req.helpers.data.type.is(assignedTo, 'string') || req.helpers.data.type.is(assignedTo, 'list')){
        let ad = req.helpers.session.auth.authDetails(req, res);

        return {
            assignedBy:ad.userId,
            assignedAt:new Date(),
            status:'APPROVAL_PENDING',
            assignerComment:req.helpers.json.get(data, 'comment', '')
        }
    };

    return {};
}

const mergeAssignedTo = async (old, list, req, res, next) => {
    old.assignedTo = req.helpers.array.merge(req.helpers.json.get(old, 'assignedTo', []), list);

    return old;
}

const merge = async (old, data, req, res, next) => {
    let ad = req.helpers.session.auth.authDetails(req, res);
    let assignedTo = req.helpers.json.get(data, 'assignedTo', '');
        data = req.helpers.json.merge(data, await createValues(data, req, res, next));
        //data = req.helpers.json.merge(data, await assignerValues(data, req, res, next));

    if(assignedTo){
        if(req.helpers.data.type.is(assignedTo, 'string')){
            //old = await mergeAssignedTo(old, [assignedTo], req, res, next);
        }

        if(req.helpers.data.type.is(assignedTo, 'list')){
            //old = await mergeAssignedTo(old, assignedTo, req, res, next);
        }

        delete data.assignedTo;
    }

    let rval = req.helpers.json.merge(old, data);
        rval.assignedTo = req.helpers.array.removeDuplicate(JSON.parse(JSON.stringify(rval.assignedTo || [])));

    return rval;
}

const create = async (doc, data, req, res, next) => {
    let draft = req.helpers.json.get(doc, '_meta.draft', {});
        doc._meta = doc._meta || {};
        doc._meta.draft = await merge(draft, data, req, res, next);
    
    return doc;
}

exports.merge = merge;
exports.create = create;