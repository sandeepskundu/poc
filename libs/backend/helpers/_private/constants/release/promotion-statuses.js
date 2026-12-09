const map = Object.freeze({
    failed: 'PROMO-FAILED',
    pending: 'PROMO-PENDING',
    deployed: 'PROMO-DEPLOYED',
    deploying: 'PROMO-DEPLOYING',
    rolledBack: 'PROMO-ROLLED-BACK'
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