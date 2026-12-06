const phases = require('./phases');

const configs = Object.freeze({
    [phases.map.draftSubmitted]: Object.freeze({
        draftCreated: 'DRAFT-CREATED',
        draftSubmitted: 'DRAFT-SUBMITTED'
    }),
    [phases.map.inGrooming]: Object.freeze({
        groomPending: 'GROOM-PENDING',
        groomInProgress: 'GROOM-IN-PROGRESS',
        groomNeedsClarification: 'GROOM-NEEDS-CLARIFICATION',
        groomApproved: 'GROOM-APPROVED'
    }),
    [phases.map.development]: Object.freeze({
        devScheduled: 'DEV-SCHEDULED',
        devInProgress: 'DEV-IN-PROGRESS',
        devCodeReview: 'DEV-CODE-REVIEW',
        devCompleted: 'DEV-COMPLETED'
    }),
    [phases.map.qa]: Object.freeze({
        qaScheduled: 'QA-SCHEDULED',
        qaInProgress: 'QA-IN-PROGRESS',
        qaVerified: 'QA-VERIFIED',
        qaDefectsFound: 'QA-DEFECTS-FOUND'
    }),
    [phases.map.qaApprovalBoard]:Object.freeze({
        qaBoardCrossVerification: 'QA-BOARD-CROSS-VERIFICATION',
        qaBoardApproved: 'QA-BOARD-APPROVED',
        qaBoardRejected: 'QA-BOARD-REJECTED'
    }),
    [phases.map.freezeAndRelease]: Object.freeze({
        frozenLocked: 'FROZEN-LOCKED',
        frozenReleaseClubbed: 'FROZEN-RELEASE-CLUBBED',
        frozenClosedDeployed: 'FROZEN-CLOSED-DEPLOYED'
    })
});

const map = Object.freeze(
  Object.assign({}, ...Object.values(configs))
)

const list = (() => {
    let rv = [];

    for(let a in map){
        rv.push({
            id:map[a],
            label: '',
            description: ''
        })
    }

    return rv;
})()

exports.list = list;
exports.map = {
    byKey:map,
    byPhase:configs
};