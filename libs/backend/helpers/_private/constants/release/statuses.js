const map = Object.freeze({
    planning: 'REL-PLANNING',
    frozen: 'REL-FROZEN',
    deploying: 'REL-DEPLOYING',
    released: 'REL-RELEASED',
    rolledBack: 'REL-ROLLED-BACK'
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