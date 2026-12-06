const map = Object.freeze({
    pending: 'APPROVAL-PENDING',
    approved: 'APPROVAL-APPROVED',
    rejected: 'APPROVAL-REJECTED'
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