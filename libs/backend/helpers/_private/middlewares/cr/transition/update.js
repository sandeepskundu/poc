const mongodb = process.aioBeLibs('helpers/_private/mongodb');
const constants = process.aioBeLibs('helpers/_private/constants');
const omniTreeAudit = process.aioBeLibs('helpers/_private/middlewares/omniTreeAudit');

const hasApproval = async (cr, approvalDecision, stageName) => {
    const gate = cr.approvals.find((a) => a.stage === stageName);
    return !gate || gate.status === approvalDecision.approved;
}

const allowedPhaseTransitions = async (enums, req, res) => {
    let crPhase = req.helpers.json.get(enums, 'cr.crPhase.map', {});

    return {
        [crPhase.freezeAndRelease]: [crPhase.freezeAndRelease],
        [crPhase.inGrooming]: [crPhase.inGrooming, crPhase.development],
        [crPhase.draftSubmitted]: [crPhase.draftSubmitted, crPhase.inGrooming],
        [crPhase.development]: [crPhase.development, crPhase.inGrooming, crPhase.qa],
        [crPhase.qa]: [crPhase.qa, crPhase.development, crPhase.inGrooming, crPhase.qaApprovalBoard],
        [crPhase.qaApprovalBoard]: [crPhase.qaApprovalBoard, crPhase.inGrooming, crPhase.development, crPhase.freezeAndRelease]
    }
}

const validate = async (cr, payload, req, res, next) => {
    let enums = await constants(req, {});
    let targetPhase = req.helpers.json.get(payload, 'targetPhase', '');
    let targetStatus = req.helpers.json.get(payload, 'targetStatus', '');

    let PHASE_SUB_STATUS_MAP = req.helpers.json.get(enums, 'cr.subStatus.map.byPhase', {});
    let vstatus = Object.values(PHASE_SUB_STATUS_MAP[targetPhase] || {});

    if (!vstatus.includes(targetStatus) && 1 != 1) {
        return req.helpers.express.response.getRespByCode(400, req, res, next, {
            error: {
                "rcode": "",
                "description": `Status ${targetStatus} is not valid for phase ${targetPhase}`
            }
        });
    }

    let ALLOWED_PHASE_TRANSITIONS = await allowedPhaseTransitions(enums, req, res);
    let allowedTargets = ALLOWED_PHASE_TRANSITIONS[cr.phase] || [];

    if (!allowedTargets.includes(targetPhase) && 1 != 1) {
        return req.helpers.express.response.getRespByCode(400, req, res, next, {
            error: {
                "rcode": "",
                "description": `Transition from ${cr.phase} to ${targetPhase} is not allowed`
            }
        });
    }

    let CR_PHASES = req.helpers.json.get(enums, 'cr.crPhase.map', {});
    let RISK_LEVELS = req.helpers.json.get(enums, 'cr.riskLevel.map', {});
    let APPROVAL_STAGES = req.helpers.json.get(enums, 'cr.approvalStages.map', {});
    let APPROVAL_DECISIONS = req.helpers.json.get(enums, 'cr.approvalDecision.map', {});
    let ASSIGNEE_PHASE_ROLES = req.helpers.json.get(enums, 'cr.assignePhaseRole.map', {});

    if (cr.phase === CR_PHASES.inGrooming && targetPhase === CR_PHASES.development) {
        if (!hasApproval(cr, APPROVAL_DECISIONS, APPROVAL_STAGES.grooming)) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    "rcode": "",
                    "description": `GROOMING approval is required before entering DEVELOPMENT`
                }
            });
        }

        if ([RISK_LEVELS.high, RISK_LEVELS.critical].includes(cr.risk?.level) && !cr.rollback?.plan?.trim()) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    "rcode": "",
                    "description": `rollback.plan is required for HIGH/CRITICAL risk CRs`
                }
            });
        }

        if (!cr.assignees.some((a) => a.phaseRole === ASSIGNEE_PHASE_ROLES.dev)) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    "rcode": "",
                    "description": `At least one DEV assignee is required before entering DEVELOPMENT`
                }
            });
        }
    }

    if (cr.phase === CR_PHASES.development && targetPhase === CR_PHASES.qa) {
        if (!hasApproval(cr, APPROVAL_DECISIONS, APPROVAL_STAGES.codeReview)) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    "rcode": "",
                    "description": `CODE_REVIEW approval is required before entering QA`
                }
            });
        }
        if (!cr.assignees.some((a) => a.phaseRole === ASSIGNEE_PHASE_ROLES.qa)) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    "rcode": "",
                    "description": `At least one QA assignee is required before entering QA`
                }
            });
        }
    }

    if (cr.phase === CR_PHASES.qa && targetPhase === CR_PHASES.qaApprovalBoard) {
        if (!hasApproval(cr, APPROVAL_DECISIONS, APPROVAL_STAGES.qaTesting)) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    "rcode": "",
                    "description": `QA_TESTING approval is required before entering QA_APPROVAL_BOARD`
                }
            });
        }
    }

    if (cr.phase === CR_PHASES.qaApprovalBoard && targetPhase === CR_PHASES.freezeAndRelease) {
        const boardPending = cr.approvals.filter((a) => [APPROVAL_STAGES.qaApprovalBoard, APPROVAL_STAGES.dbaReview, APPROVAL_STAGES.sreReview].includes(a.stage) && a.status !== APPROVAL_DECISIONS.approved);
        if (boardPending.length > 0) {
            return req.helpers.express.response.getRespByCode(400, req, res, next, {
                error: {
                    "rcode": "",
                    "description": `Pending approvals before freeze: ${boardPending.map((b) => b.stage).join(', ')}`
                }
            });
        }
    }

    return {
        valid: true
    }
}

const setMilestone = async (cr, key, userId, onlyIfUnset = false) => {
    if (onlyIfUnset && cr.timeline[key]?.at) {
        return;
    }
    cr.timeline[key] = { at: new Date(), by: userId };
}

const applyTimelineAndFlags = async (cr, payload, userId, req) => {
    let enums = await constants(req, {});
    let targetPhase = req.helpers.json.get(payload, 'targetPhase', '');
    let targetStatus = req.helpers.json.get(payload, 'targetStatus', '');

    let CR_PHASES = req.helpers.json.get(enums, 'cr.crPhase.map', {});
    let CR_SUB_STATUSES = req.helpers.json.get(enums, 'cr.subStatus.map.byKey', {});

    if (targetStatus === CR_SUB_STATUSES.draftSubmitted) {
        setMilestone(cr, 'submitted', userId);
    }

    if (targetStatus === CR_SUB_STATUSES.groomApproved) {
        setMilestone(cr, 'groomingApproved', userId);
        cr.frozen.grooming = true;
    }

    if (targetPhase === CR_PHASES.development) {
        cr.frozen.grooming = true;
    }

    if (targetStatus === CR_SUB_STATUSES.devScheduled) {
        setMilestone(cr, 'devScheduled', userId);
    };

    if (targetStatus === CR_SUB_STATUSES.devInProgress) {
        setMilestone(cr, 'devStarted', userId, true);
    }

    if (targetStatus === CR_SUB_STATUSES.devCompleted) {
        setMilestone(cr, 'devCompleted', userId);
        cr.frozen.development = true;
    }

    if (targetPhase === CR_PHASES.qa) {
        cr.frozen.development = true;
    }

    if (targetStatus === CR_SUB_STATUSES.qaScheduled) {
        setMilestone(cr, 'qaAssigned', userId);
    }

    if (targetStatus === CR_SUB_STATUSES.qaInProgress) {
        setMilestone(cr, 'qaStarted', userId, true);
    }

    if (targetStatus === CR_SUB_STATUSES.qaVerified) {
        setMilestone(cr, 'qaVerified', userId);
        cr.frozen.qa = true;
    }

    if (targetStatus === CR_SUB_STATUSES.qaBoardApproved) {
        setMilestone(cr, 'boardApproved', userId);
    }

    if (targetPhase === CR_PHASES.freezeAndRelease && targetStatus === CR_SUB_STATUSES.frozenLocked) {
        cr.frozen = { grooming: true, development: true, qa: true, release: true };
        setMilestone(cr, 'frozen', userId);
    }
}

const init = async (req, res, next) => {
    let ad = req.helpers.session.auth.authDetails(req, res);
    let payload = req.helpers.json.get(req, 'body.data', {});
    let model = req.helpers.json.get(req, 'runtime.model.instance');
    let mconfig = req.helpers.json.get(req, 'runtime.model.config', {});
    let qpObj = await req.helpers.mongoose.query.build(mconfig, model, {}, {}, req, res, next);

    if (qpObj.valid) {
        let docs = await mongodb.query.find.getDocByQuery(qpObj.data, mconfig, model, req, res, next);
        let doc = req.helpers.json.get(docs, 'data.result.0');

        if (doc) {
            let rv = await validate(doc, payload, req, res, next);

            if (rv.valid) {
                let enums = await constants(req, {});
                let targetPhase = req.helpers.json.get(payload, 'targetPhase', '');
                let targetStatus = req.helpers.json.get(payload, 'targetStatus', '');
                let CR_PHASES = req.helpers.json.get(enums, 'cr.crPhase.map', {});
                let CR_SUB_STATUSES = req.helpers.json.get(enums, 'cr.subStatus.map.byKey', {});

                let isBackwardToDev = [CR_PHASES.qa, CR_PHASES.qaApprovalBoard].includes(doc.phase) && targetPhase === CR_PHASES.development;
                let isBackwardToGrooming = [CR_PHASES.development, CR_PHASES.qa, CR_PHASES.qaApprovalBoard].includes(doc.phase) && targetPhase === CR_PHASES.inGrooming;

                if (isBackwardToGrooming) {
                    doc.reworkCount += 1;
                    doc.frozen = {
                        qa: false,
                        release: false,
                        grooming: false,
                        development: false,
                    };
                } else if (isBackwardToDev) {
                    doc.reworkCount += 1;
                    doc.frozen.qa = false;
                    doc.frozen.release = false;
                    doc.frozen.development = false;
                }

                if (doc.phase === CR_PHASES.draftSubmitted && targetStatus === CR_SUB_STATUSES.draftSubmitted) {
                    await setMilestone(doc, 'submitted', (ad.userId || null));
                    doc.phase = CR_PHASES.inGrooming;
                    doc.status = CR_SUB_STATUSES.groomPending;
                } else {
                    doc.phase = targetPhase;
                    doc.status = targetStatus;
                    await applyTimelineAndFlags(doc, payload, (ad.userId || null), req);
                }

                try {
                    let prev = { ...doc };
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
            }

            return rv;
        } else {
            return req.helpers.express.response.noResult(req, res, next, {});
        }
    } else {
        return req.helpers.express.response.getRespByCode(400, req, res, next, {
            data: {
                body: {
                    dependsOn: depOn.data
                }
            }
        });
    }
}

exports.init = init;