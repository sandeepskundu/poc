const map = Object.freeze({
    included: 'MAP-INCLUDED',
    removed: 'MAP-REMOVED',
    cherryPicked: 'MAP-CHERRY-PICKED'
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