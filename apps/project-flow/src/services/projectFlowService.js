import { completedDocuments, completedDocumentTypes, currentUser, createOperatorSubjects, laneDefinitions, workspaceProjectSeeds } from '../mock/flowMockData'
import { getCurrentEnabledFlowVersion, getProcessNodesSnapshot } from './processConfigService'

const clone = value => JSON.parse(JSON.stringify(value))
let projectStore = clone(workspaceProjectSeeds)

const statusLabelMap = {
  NOT_STARTED: '未开始',
  IN_PROGRESS: '进行中',
  COMPLETED: '已完成'
}

const typeLabelMap = {
  UPLOAD: '上传附件',
  DOCUMENT: '选择已完成单据'
}

function nowText () {
  const date = new Date()
  const pad = value => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function canActivate (node, stateMap) {
  return node.predecessorIds.length > 0 && node.predecessorIds.every(id => stateMap[id] === 'COMPLETED')
}

function normalizeStateMap (seed, nodes) {
  const stateMap = { ...seed.nodeStateMap }
  nodes.filter(node => node.enabled).forEach(node => {
    if (!stateMap[node.id]) stateMap[node.id] = node.isInitial ? 'IN_PROGRESS' : 'NOT_STARTED'
  })
  let changed = true
  while (changed) {
    changed = false
    nodes.filter(node => node.enabled).forEach(node => {
      if (stateMap[node.id] === 'NOT_STARTED' && canActivate(node, stateMap)) {
        stateMap[node.id] = 'IN_PROGRESS'
        changed = true
      }
    })
  }
  return stateMap
}

function latestPredecessorCompletion (node, recordMap) {
  const completedTimes = (node.predecessorIds || [])
    .map(id => {
      const record = recordMap[id] || {}
      return record.businessCompletedAt || record.completedAt
    })
    .filter(Boolean)
    .sort()
  return completedTimes.length ? completedTimes[completedTimes.length - 1] : ''
}

function normalizedOperatorSubjects (node) {
  return node.operatorSubjects && node.operatorSubjects.length
    ? node.operatorSubjects
    : createOperatorSubjects(node.operators || [])
}

function canOperateNode (node, status) {
  if (node.isInitial || status !== 'IN_PROGRESS' || !currentUser.hasProjectNodeOperateButton) return false
  const roleCodes = currentUser.roleCodes || []
  return normalizedOperatorSubjects(node).some(subject => subject.subjectType === 'USER'
    ? subject.subjectId === currentUser.id
    : roleCodes.includes(subject.subjectId))
}

function operatorDisplay (node) {
  return normalizedOperatorSubjects(node).map(subject => subject.subjectName).filter(Boolean).join('、') || '未配置'
}

function todoMaterialSummary (node) {
  if (node.type === 'DOCUMENT') {
    const documentType = completedDocumentTypes.find(item => item.code === node.completedDocumentType)
    return documentType ? documentType.name : node.completedDocumentType || '待选择已完成单据'
  }
  return (node.requiredAttachments || []).map(item => item.name).join('、') || '请上传办理附件'
}

function buildNodeRecords (seed, nodes, stateMap) {
  const recordMap = clone(seed.nodeRecordMap || {})
  const sortedNodes = nodes.slice().sort((a, b) => a.order - b.order)
  let changed = true
  while (changed) {
    changed = false
    sortedNodes.forEach(node => {
      const current = recordMap[node.id] || {}
      const startedAt = current.startedAt || latestPredecessorCompletion(node, recordMap)
      if (startedAt && startedAt !== current.startedAt) {
        recordMap[node.id] = { ...current, startedAt }
        changed = true
      }
    })
  }
  nodes.forEach(node => {
    const current = recordMap[node.id] || {}
    const status = stateMap[node.id]
    const isCompletedDemo = status === 'COMPLETED' && Boolean(seed.demoMode)
    const demoDocument = node.type === 'DOCUMENT'
      ? completedDocuments.find(item => item.typeCode === node.completedDocumentType) || null
      : null
    const demoAttachments = node.type === 'UPLOAD'
      ? (node.requiredAttachments || []).map(item => ({ name: `${item.name}.pdf`, requirementName: item.name }))
      : []
    recordMap[node.id] = {
      startedAt: current.startedAt || latestPredecessorCompletion(node, recordMap) || (status !== 'NOT_STARTED' ? seed.demoStartedAt || (node.isInitial ? seed.createdAt || '' : '') : ''),
      businessCompletedAt: current.businessCompletedAt || current.completedAt || (isCompletedDemo ? seed.demoCompletedAt || '' : ''),
      platformUpdatedAt: current.platformUpdatedAt || current.completedAt || (isCompletedDemo ? seed.demoCompletedAt || '' : ''),
      actualHandler: current.actualHandler || (isCompletedDemo ? (node.isInitial ? '系统审批' : (node.operators[0] || '演示办理人')) : ''),
      attachments: current.attachments || (isCompletedDemo ? demoAttachments : []),
      relatedDocument: current.relatedDocument || (isCompletedDemo ? demoDocument : null),
      remark: current.remark || (isCompletedDemo ? '演示项目节点已完成' : '')
    }
  })
  return recordMap
}

function buildProject (seed) {
  const enabledVersion = getCurrentEnabledFlowVersion()
  const flowVersionId = seed.flowVersionId || (enabledVersion && enabledVersion.id)
  const flowVersionNo = seed.flowVersionNo || (enabledVersion && enabledVersion.versionNo) || ''
  const processNodes = getProcessNodesSnapshot(flowVersionId)
  const stateMap = normalizeStateMap(seed, processNodes)
  const enabledNodes = processNodes.filter(node => node.enabled)
  const completedCount = enabledNodes.filter(node => stateMap[node.id] === 'COMPLETED').length
  const recordMap = buildNodeRecords(seed, enabledNodes, stateMap)
  const nodes = enabledNodes.map(node => ({
    ...clone(node),
    ...clone(recordMap[node.id]),
    status: stateMap[node.id],
    statusLabel: statusLabelMap[stateMap[node.id]],
    handler: node.isInitial ? '系统审批' : (node.operators[0] || '待配置'),
    time: recordMap[node.id].businessCompletedAt || '',
    canOperate: canOperateNode(node, stateMap[node.id]),
    operatorDisplay: operatorDisplay(node),
    todoMaterialSummary: todoMaterialSummary(node)
  }))
  const initialNode = nodes.find(node => node.isInitial)
  const marketingNodes = nodes.filter(node => node.lane === '营销前置' && !node.isInitial).sort((a, b) => a.order - b.order)
  const mainNodes = initialNode ? [initialNode].concat(marketingNodes) : marketingNodes
  const mainNodeIds = new Set(mainNodes.map(node => node.id))
  const lanes = laneDefinitions.filter(lane => lane.name !== '营销前置').map(lane => ({
    ...lane,
    nodes: nodes.filter(node => node.lane === lane.name && !mainNodeIds.has(node.id)).sort((a, b) => a.order - b.order)
  })).filter(lane => lane.nodes.length)
  return {
    id: seed.id,
    name: seed.marketingProjectName,
    code: seed.marketingProjectCode,
    marketingProjectCode: seed.marketingProjectCode,
    unit: seed.unit,
    manager: seed.manager || '待确认',
    triangleApplicationId: seed.triangleApplicationId,
    flowVersionId,
    flowVersionNo,
    status: completedCount === enabledNodes.length ? 'COMPLETED' : 'IN_PROGRESS',
    statusLabel: completedCount === enabledNodes.length ? '已完成' : '进行中',
    progress: Math.round(completedCount / enabledNodes.length * 100),
    todoNodeCount: nodes.filter(node => node.canOperate).length,
    expanded: Boolean(seed.expanded),
    mainNodes,
    lanes
  }
}

export function listWorkspaceProjects () {
  return Promise.resolve(projectStore.map(buildProject))
}

export function listMyTodoNodes () {
  const projects = projectStore.map(buildProject)
  const todos = []
  projects.forEach(project => {
    project.mainNodes.concat(...project.lanes.map(lane => lane.nodes)).forEach(node => {
      if (!node.canOperate) return
      todos.push({
        projectId: project.id,
        marketingProjectCode: project.marketingProjectCode,
        projectName: project.name,
        nodeId: node.id,
        nodeName: node.name,
        nodeType: node.type,
        nodeTypeLabel: typeLabelMap[node.type] || '节点办理',
        startedAt: node.startedAt || '',
        materialSummary: node.todoMaterialSummary,
        canOperate: node.canOperate,
        order: node.order
      })
    })
  })
  return Promise.resolve(todos.sort((left, right) => {
    const leftTime = left.startedAt || '9999-99-99 99:99'
    const rightTime = right.startedAt || '9999-99-99 99:99'
    return leftTime.localeCompare(rightTime) || left.marketingProjectCode.localeCompare(right.marketingProjectCode) || left.order - right.order
  }))
}

export function upsertProjectFromApplication (application) {
  let seed = projectStore.find(item => item.marketingProjectCode === application.marketingProjectCode)
  const enabledVersion = getCurrentEnabledFlowVersion()
  const applicationVersionId = application.flowVersionId || (enabledVersion && enabledVersion.id)
  const applicationVersionNo = application.flowVersionNo || (enabledVersion && enabledVersion.versionNo) || ''
  if (!seed) {
    seed = {
      id: `project-${Date.now()}`,
      marketingProjectCode: application.marketingProjectCode,
      marketingProjectName: application.marketingProjectName,
      unit: application.branchName,
      triangleApplicationId: application.id,
      flowVersionId: applicationVersionId,
      flowVersionNo: applicationVersionNo,
      manager: application.projectManager && application.projectManager.name,
      createdAt: application.submittedAt,
      nodeRecordMap: {
        'node-triangle': {
          startedAt: application.submittedAt,
          businessCompletedAt: application.approvalStatus === 'COMPLETED' ? nowText() : '',
          platformUpdatedAt: application.approvalStatus === 'COMPLETED' ? nowText() : '',
          actualHandler: application.createdBy && application.createdBy.name,
          attachments: clone(application.announcementFiles || []),
          relatedDocument: null,
          remark: application.approvalStatus === 'COMPLETED' ? '重点项目投标申请审批通过' : '审批处理中'
        }
      },
      nodeStateMap: { 'node-triangle': application.approvalStatus === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS' }
    }
    if (application.approvalStatus === 'COMPLETED') seed.nodeStateMap['node-opening'] = 'IN_PROGRESS'
    projectStore.push(seed)
  } else {
    seed.triangleApplicationId = application.id
    if (!seed.flowVersionId) {
      seed.flowVersionId = applicationVersionId
      seed.flowVersionNo = applicationVersionNo
    }
    seed.manager = application.projectManager && application.projectManager.name
    seed.nodeRecordMap = seed.nodeRecordMap || {}
    const triangleRecord = seed.nodeRecordMap['node-triangle'] || {}
    seed.nodeRecordMap['node-triangle'] = {
      ...triangleRecord,
      startedAt: application.submittedAt,
      businessCompletedAt: application.approvalStatus === 'COMPLETED' ? (triangleRecord.businessCompletedAt || triangleRecord.completedAt || nowText()) : '',
      platformUpdatedAt: application.approvalStatus === 'COMPLETED' ? (triangleRecord.platformUpdatedAt || nowText()) : '',
      actualHandler: application.createdBy && application.createdBy.name,
      attachments: clone(application.announcementFiles || []),
      remark: application.approvalStatus === 'COMPLETED' ? '重点项目投标申请审批通过' : '审批处理中'
    }
    seed.nodeStateMap['node-triangle'] = application.approvalStatus === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS'
    if (application.approvalStatus === 'COMPLETED' && !seed.nodeStateMap['node-opening']) seed.nodeStateMap['node-opening'] = 'IN_PROGRESS'
  }
  return Promise.resolve(buildProject(seed))
}

export function removeProjectByMarketingCode (marketingProjectCode) {
  projectStore = projectStore.filter(item => item.marketingProjectCode !== marketingProjectCode)
  return Promise.resolve()
}

export function completeProjectNode (marketingProjectCode, nodeId, payload = {}) {
  const seed = projectStore.find(item => item.marketingProjectCode === marketingProjectCode)
  if (!seed) return Promise.reject(new Error('未找到项目流程'))
  const project = buildProject(seed)
  const node = project.mainNodes.concat(...project.lanes.map(lane => lane.nodes)).find(item => item.id === nodeId)
  if (!node) return Promise.reject(new Error('未找到项目节点'))
  if (node.status !== 'IN_PROGRESS') return Promise.reject(new Error('当前节点不可办理'))
  if (!node.canOperate) return Promise.reject(new Error('当前节点状态或办理权限已变化，请刷新后重试。'))
  seed.nodeRecordMap = seed.nodeRecordMap || {}
  seed.nodeRecordMap[nodeId] = {
    startedAt: node.startedAt || nowText(),
    businessCompletedAt: payload.businessCompletedAt || nowText(),
    platformUpdatedAt: nowText(),
    actualHandler: payload.actualHandler || '',
    attachments: clone(payload.attachments || []),
    relatedDocument: clone(payload.relatedDocument || null),
    remark: payload.remark || ''
  }
  seed.nodeStateMap[nodeId] = 'COMPLETED'
  return Promise.resolve(buildProject(seed))
}
