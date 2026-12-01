const createValues = async (data, req, res, next) => {
    let ad = req.helpers.session.auth.authDetails(req, res);

    return {
        submittedBy:ad.userId,
        submittedAt:new Date(),
        status:'APPROVAL-PENDING',
        details:data.details || {},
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
            assignerComment:req.helpers.json.get(data, 'comment', '')
        }
    };

    return {};
}

const mergeAssignedTo = async (old, list, req, res, next) => {
    old.assignedTo = req.helpers.array.merge(req.helpers.json.get(old, 'assignedTo', []), list);

    return old;
}

const removeDupAssigned = async (rval, req, res) => {
    rval.assignedTo = req.helpers.array.removeDuplicate(JSON.parse(JSON.stringify(rval.assignedTo || [])));

    return rval;
}

const merge = async (old, data, req, res, next) => {
    data = await createValues(data, req, res, next);

    return await removeDupAssigned(req.helpers.json.merge(old, data), req, res);
}

const create = async (doc, data, req, res, next) => {
    let draft = req.helpers.json.get(doc, '_meta.draft', {});
        doc._meta = doc._meta || {};
        doc._meta.draft = await merge(draft, data, req, res, next);
    
    return doc;
}

const assigne = async (doc, data, req, res, next) => {
    let ndoc = await assignerValues(data, req, res, next);
    let draft = req.helpers.json.get(doc, '_meta.draft', {});   
    let assignedTo = req.helpers.json.get(data, 'assignedTo', '');

    if(assignedTo){
        if(req.helpers.data.type.is(assignedTo, 'string')){
            draft = await mergeAssignedTo(draft, [assignedTo], req, res, next);
        }

        if(req.helpers.data.type.is(assignedTo, 'list')){
            draft = await mergeAssignedTo(draft, assignedTo, req, res, next);
        }
    }

    doc._meta = doc._meta || {};
    doc._meta.draft = await removeDupAssigned(req.helpers.json.merge(draft, ndoc), req, res);
    
    return doc;
};

const approve = async (doc, data, req, res, next) => {
        doc._meta = doc._meta || {};

    let status = req.helpers.json.get(data, 'status', '');
    let ad = req.helpers.session.auth.authDetails(req, res);
    let draft = req.helpers.json.get(doc, '_meta.draft', {});
    let rval = {
        status:status,
        approvedBy:ad.userId,
        approvedAt:new Date(),
        approverComment:req.helpers.json.get(data, 'comment', '')
    }

    if(status === 'DRAFT-REJECTED'){
        doc._meta.draft = req.helpers.json.merge(draft, rval);
    }

    if(status === 'PUBLISHED'){
        let details = req.helpers.json.get(draft, 'details', {});
            doc._meta.draft = req.helpers.json.merge(draft, rval);
            doc._meta.draft.details = {};
            doc = req.helpers.json.merge(doc, details);
    }

    return doc;
};

exports.merge = merge;
exports.create = create;
exports.approve = approve;
exports.assigne = assigne;