const helpers = require('./../helpers');

const map = {
    'details/v1/new/create':require('./details_v1_new_create'), // router.get('/nodes/roots', treeController.getRoots);
    'details/v1/byId/fetch':require('./details_v1_byId_fetch'),
    'list/v1/byFilters/fetch':require('./list_v1_byFilters_fetch'),
};

exports.get = async (name, req, extend, list, globalConf) => {
    return await helpers.build(name, map, req, extend, list, globalConf)
};