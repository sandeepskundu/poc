const mongodb = process.aioBeLibs('helpers/_private/mongodb');
const constants = process.aioBeLibs('helpers/_private/constants');
const iCounter = process.aioBeLibs('helpers/_private/index-counter');
const helpers = process.aioBeLibs('helpers/_private/helpers/omniTree');


const initialApproval = async (enums, req, res, next) => {
    return [{
        order: 1,
        required: {
            role: req.helpers.json.get(enums, 'cr.roles.map.qaLead', 'ROLE-QA-LEAD')
        },
        stage: req.helpers.json.get(enums, 'cr.approvalStages.map.grooming', 'STAGE-GROOMING'),
        status: req.helpers.json.get(enums, 'cr.approvalDecision.map.pending', 'APPROVAL-PENDING')
    }, {
        order: 2,
        required: {
            role: req.helpers.json.get(enums, 'cr.roles.map.developer', 'ROLE-DEVELOPER')
        },
        stage: req.helpers.json.get(enums, 'cr.approvalStages.map.codeReview', 'STAGE-CODE-REVIEW'),
        status: req.helpers.json.get(enums, 'cr.approvalDecision.map.pending', 'APPROVAL-PENDING')
    }, {
        order: 3,
        required: {
            role: req.helpers.json.get(enums, 'cr.roles.map.qa', 'ROLE-QA')
        },
        stage: req.helpers.json.get(enums, 'cr.approvalStages.map.qaTesting', 'STAGE-QA-TESTING'),
        status: req.helpers.json.get(enums, 'cr.approvalDecision.map.pending', 'APPROVAL-PENDING')
    }, {
        order: 4,
        required: {
            role: req.helpers.json.get(enums, 'cr.roles.map.qaLead', 'ROLE-QA-LEAD')
        },
        stage: req.helpers.json.get(enums, 'cr.approvalStages.map.qaApprovalBoard', 'STAGE-QA-APPROVAL-BOARD'),
        status: req.helpers.json.get(enums, 'cr.approvalDecision.map.pending', 'APPROVAL-PENDING')
    }];
}

const deduplicateAssignees = async (assignees, assignedBy) => {
    const seen = new Set();
    const result = [];
    for (const a of assignees) {
        const key = `${a.userId}:${a.phaseRole}`;
        if (seen.has(key)) {
            throw new AppError(`Duplicate assignee for user ${a.userId} in role ${a.phaseRole}`, 400);
        }
        seen.add(key);
        result.push({
            userId: a.userId,
            phaseRole: a.phaseRole,
            isPrimary: Boolean(a.isPrimary),
            comment: a.comment || '',
            assigned: {
                by: assignedBy,
                at: new Date()
            }
        });
    }
    return result;
}


const init = async (req, res, next) => {
    let enums = await constants(req, {});
    let ad = req.helpers.session.auth.authDetails(req, res);
    let payload = req.helpers.json.get(req, 'body.data', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance');
    let mconfig = req.helpers.json.get(req, 'runtime.model.config', {})
    let data = {
        title: req.helpers.json.get(payload, 'title', ''),
        summary: req.helpers.json.get(payload, 'summary', ''),
        description: req.helpers.json.get(payload, 'description', ''),
        risk: {
            level: req.helpers.json.get(payload, 'risk.level', '')
        },
        service: {
            name: req.helpers.json.get(payload, 'service.name', '')
        },
        rollback: {
            plan: req.helpers.json.get(payload, 'rollback.plan', '')
        }
    };

    data = await req.helpers.mongoose.docHelpers.defaultValues.atInsert(data, req, res);
    data = req.helpers.mongoose.docHelpers.runtime.parse(data, mconfig, req, res, next);

    data = req.helpers.json.merge(data, {
        code: `CR-${await iCounter.getNext(req, 'cr')}`,
        approvals: await initialApproval(enums, req, res, next),
        createdBy: req.helpers.json.get(ad, 'userId', ad.anonId),
        phase: req.helpers.json.get(enums, 'cr.crPhase.map.draftSubmitted', 'PHASE-DRAFT-SUBMITTED'), // CR_PHASES.draftSubmitted,
        status: req.helpers.json.get(enums, 'cr.subStatus.map.byKey.draftCreated', 'DRAFT-CREATED'), //CR_SUB_STATUSES.draftCreated,
    });

    let d = new model(data);
    let v = d.validateSync();
    let errs = req.helpers.json.val(v, 'errors', {});
    let elen = req.helpers.json.length(errs);

    if (elen > 1) {
        let doc = await mongodb.query.utils.errorMap({ doc: data, error: v }, req, mconfig);
        return req.helpers.express.response.getRespByCode(400, req, res, next, {
            data: req.helpers.mongoose.docHelpers.transform.start(doc, {}, mconfig, model, req, res)
        });
    } else {
        try {
            await d.save();
            d = await req.helpers.mongoose.docHelpers.addRuntime([d], mconfig, model, req, res);
            return req.helpers.express.response.getRespByCode(200, req, res, next, {
                data:req.helpers.json.lean(d[0] || {})
            });
        } catch (error) {
            let doc = await mongodb.query.utils.errorMap({ doc: data, error: error }, req, mconfig);
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                data: req.helpers.mongoose.docHelpers.transform.start(doc, {}, mconfig, model, req, res)
            });
        }
    }
}

exports.init = init;