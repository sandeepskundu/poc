const helpers = require('./../helpers');

const map = {
    'details/v1/new/create':require('./details_v1_new_create'), // router.get('/nodes/roots', treeController.getRoots);
};

exports.get = async (name, req, extend, list, globalConf) => {
    return await helpers.build(name, map, req, extend, list, globalConf)
};