const helpers = process.aioBeLibs('helpers/_private/helpers/omniTree');


async function loadReferenceMap(flatNodes) {
  const refIds = [];
  for (const n of flatNodes) {
    const meta = {}; // getNodeMeta(n);
    const refId =
      meta?.relations?.refNodeId ||
      meta?.refNodeId ||
      n?.extend?.relations?.refNodeId ||
      n?.extend?.refNodeId;
    if (refId && ObjectId.isValid(String(refId))) {
      refIds.push(new ObjectId(String(refId)));
    }
  }
  if (refIds.length === 0) return new Map();

  const referencedDocs = await TreeNode.find({ _id: { $in: refIds } }).lean();
  const refMap = new Map();
  for (const doc of referencedDocs) {
    refMap.set(String(doc._id), doc);
  }
  return refMap;
}

const init = async (req, res, next) => {
    let data = req.helpers.json.get(req, 'body.data', {});
    let nodeId = req.helpers.json.get(data, 'nodeId', '');
    let model = req.helpers.json.get(req, 'runtime.model.instance', false);
    let doc = await model.findById(nodeId);

    if(doc){

        let childs = await helpers.chain.getChilds(req, res, nodeId, true, false);
            childs = req.helpers.json.get(childs, 'data', []);
        let refMap = await loadReferenceMap(childs);
        debugger;

        console.log(refMap);


        console.log(req, data, nodeId, model, doc, helpers, childs);
        //rval = await helpers.chain.getParents(req, res, mapId, 'write', {checkPermission:true});
    }else{
        return req.helpers.express.response.noResult(req, res, next, {});
    }
}

exports.init = init;