const map = Object.freeze({
    grooming: 'STAGE-GROOMING',
    codeReview: 'STAGE-CODE-REVIEW',
    qaTesting: 'STAGE-QA-TESTING',
    qaApprovalBoard: 'STAGE-QA-APPROVAL-BOARD',
    dbaReview: 'STAGE-DBA-REVIEW',
    sreReview: 'STAGE-SRE-REVIEW'
});

const list = (() => {
    let rv = [];

    for (let a in map) {
        rv.push({
            id: map[a],
            label: '',
            description: ''
        })
    }

    return rv;
})();

exports.map = map;
exports.list = list;