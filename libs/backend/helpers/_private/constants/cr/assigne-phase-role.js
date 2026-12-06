const map = Object.freeze({
    grooming: 'PHASE-ROLE-GROOMING',
    dev: 'PHASE-ROLE-DEV',
    qa: 'PHASE-ROLE-QA',
    dba: 'PHASE-ROLE-DBA',
    sre: 'PHASE-ROLE-SRE'
});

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
})();

exports.map = map;
exports.list = list;