const map = Object.freeze({
    developer: 'ROLE-DEVELOPER',
    qa: 'ROLE-QA',
    qaLead: 'ROLE-QA-LEAD',
    dba: 'ROLE-DBA',
    sre: 'ROLE-SRE',
    releaseManager: 'ROLE-RELEASE-MANAGER',
    admin: 'ROLE-ADMIN'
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