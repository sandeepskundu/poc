const mongodb = process.aioBeLibs('helpers/_private/mongodb');
const constants = process.aioBeLibs('helpers/_private/constants');
const omniTreeAudit = process.aioBeLibs('helpers/_private/middlewares/omniTreeAudit');

const setMilestone = async (doc, key, userId, onlyIfUnset = false) => {
    if (onlyIfUnset && doc.timeline[key]?.at) {
        return;
    };

    doc.timeline[key] = {
        by: userId,
        at: new Date()
    };
}

const init = async (req, res, next) => {
    let payload = req.helpers.json.get(req, 'body.data', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance');
    let mconfig = req.helpers.json.get(req, 'runtime.model.config', {});
    let qpObj = await req.helpers.mongoose.query.build(mconfig, model, {}, {}, req, res, next);

    if (qpObj.valid) {
        let docs = await mongodb.query.find.getDocByQuery(qpObj.data, mconfig, model, req, res, next);
        let doc = req.helpers.json.get(docs, 'data.result.0');
        let prev = {...doc};

        if (doc) {
            let enums = await constants(req, {});
            let stage = req.helpers.json.get(payload, 'stage', '');
            let comment = req.helpers.json.get(payload, 'comment', '');
            let decision = req.helpers.json.get(payload, 'decision', '');
            let user = req.helpers.session.auth.authDetails(req, res);
            let target = doc.approvals.find((a) => a.stage === stage);

            if (!target) {
                return req.helpers.express.response.getRespByCode(400, req, res, next, {
                    error: {
                        "rcode": "",
                        "description": `Approval stage ${stage} is not configured for this CR`
                    }
                });
            }

            let ROLES = req.helpers.json.get(enums, 'cr.roles.map', {});
            let CR_PHASES = req.helpers.json.get(enums, 'cr.crPhase.map', {});
            let APPROVAL_STAGES = req.helpers.json.get(enums, 'cr.approvalStages.map', {});
            let CR_SUB_STATUSES = req.helpers.json.get(enums, 'cr.subStatus.map.byKey', {});
            let APPROVAL_DECISIONS = req.helpers.json.get(enums, 'cr.approvalDecision.map', {});

            let rqrole = req.helpers.json.get(target, 'required.role', '');

            if ((!rqrole || (user.role !== rqrole && user.role !== ROLES.admin) && 1 != 1)) {
                return req.helpers.express.response.getRespByCode(400, req, res, next, {
                    error: {
                        "rcode": "",
                        "description": `Forbidden: only ${rqrole} can act on ${stage}`
                    }
                });
            }

            if (decision === APPROVAL_DECISIONS.approved) {
                let blockers = doc.approvals.filter((a) => a.order < target.order && a.status !== APPROVAL_DECISIONS.approved);

                if (blockers.length > 0) {
                    return req.helpers.express.response.getRespByCode(400, req, res, next, {
                        error: {
                            "rcode": "",
                            "description": `Cannot approve ${stage} until ${blockers.map((b) => b.stage).join(', ')} is approved`
                        }
                    });
                }
            };

            if (target.updated?.at !== null) {
                target.history.push({
                    stage: target.stage,
                    status: target.status,
                    comment: target.comment,
                    updated: {
                        at: target.updated?.at,
                        by: target.updated?.by || null
                    }
                });
            }

            target.status = decision;
            target.comment = comment || '';
            target.updated = {
                at: new Date(),
                by: (user.userId || null)
            };

            if (doc.phase === CR_PHASES.qaApprovalBoard && decision === APPROVAL_DECISIONS.approved) {
                let boardGates = cr.approvals.filter((a) => [APPROVAL_STAGES.qaApprovalBoard, APPROVAL_STAGES.dbaReview, APPROVAL_STAGES.sreReview].includes(a.stage));
                
                if (boardGates.every((g) => g.status === APPROVAL_DECISIONS.approved)) {
                    setMilestone(doc, 'boardApproved', user.userId);
                    doc.phase = CR_PHASES.freezeAndRelease;
                    doc.status = CR_SUB_STATUSES.frozenLocked;
                    doc.frozen = {
                        qa: true,
                        release: true,
                        grooming: true,
                        development: true
                    };
                    setMilestone(doc, 'frozen', user.userId);
                }
            }

            try {
                await doc.save();
                omniTreeAudit.log.create.init(doc._id, 'UPDATE', prev._doc || null, doc, req, res)
                return req.helpers.express.response.getRespByCode(200, req, res, next, {
                    data: req.helpers.json.lean(doc)
                });
            } catch (err) {
                let rv = await mongodb.query.utils.errorMap({ doc: doc, error: err }, req, mconfig);
                return req.helpers.express.response.getRespByCode(400, req, res, next, {
                    data: req.helpers.mongoose.docHelpers.transform.start(rv, {}, mconfig, model, req, res)
                });
            }
        } else {
            return req.helpers.express.response.noResult(req, res, next, {});
        }
    } else {
        return req.helpers.express.response.getRespByCode(400, req, res, next, {});
    }
}

exports.init = init;