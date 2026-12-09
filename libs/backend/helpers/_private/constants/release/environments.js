const map = Object.freeze({
  dev: 'ENV-DEV',
  uat: 'ENV-UAT',
  staging: 'ENV-STAGING',
  production: 'ENV-PRODUCTION'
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