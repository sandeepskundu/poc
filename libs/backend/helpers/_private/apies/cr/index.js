const helpers = require('./../helpers');

const map = {
    'details/v1/new/create':require('./details_v1_new_create'),
    'details/v1/byId/fetch':require('./details_v1_byId_fetch'),
    'details/v1/byId/update':require('./details_v1_byId_update'),
    'list/v1/byFilters/fetch':require('./list_v1_byFilters_fetch'),
    'assignee/v1/byId/update':require('./assignee_v1_byId_update'),
    'approval/v1/byId/update':require('./approval_v1_byId_update'),
    'transition/v1/byId/update':require('./transition_v1_byId_update')
};

exports.get = async (name, req, extend, list, globalConf) => {
    return await helpers.build(name, map, req, extend, list, globalConf)
};