import {
  completedDocuments,
  completedDocumentTypes,
  laneDefinitions,
  messageTemplates,
  createOperatorSubjects,
  participantOptions,
  flowVersions,
  versionNodeConfigs
} from '../mock/flowMockData'

const clone = value => JSON.parse(JSON.stringify(value))
let versionStore = clone(flowVersions)
let versionNodeStore = clone(versionNodeConfigs)

function normalizeNode (node) {
  const subjects = node.operators && node.operators.length
    ? createOperatorSubjects(node.operators)
    : clone(node.operatorSubjects || [])
  const operators = node.operators && node.operators.length
    ? node.operators.slice()
    : subjects.map(subject => subject.subjectName).filter(Boolean)
  return { ...clone(node), operators, operatorSubjects: subjects }
}

function currentEnabledVersion () {
  return versionStore.find(version => version.status === 'ENABLED') || null
}

function resolveVersion (versionId) {
  return versionStore.find(version => version.id === versionId) || currentEnabledVersion()
}

function nodesForVersion (versionId) {
  const version = resolveVersion(versionId)
  return version ? (versionNodeStore[version.id] || []).map(normalizeNode) : []
}

function validateVersion (versionId) {
  const nodes = nodesForVersion(versionId).filter(node => node.enabled !== false)
  const errors = []
  const initialNodes = nodes.filter(node => node.isInitial)
  const nodeIds = new Set(nodes.map(node => node.id))

  if (initialNodes.length !== 1) errors.push('必须且只能配置一个启用的初始节点')
  nodes.forEach(node => {
    if (!node.isInitial && (!node.predecessorIds || !node.predecessorIds.length)) errors.push(`节点“${node.name}”未配置前置节点`)
    if ((node.predecessorIds || []).some(id => id === node.id || !nodeIds.has(id))) errors.push(`节点“${node.name}”存在无效的前置节点`)
    if (!node.isInitial && (!node.operators || !node.operators.length)) errors.push(`节点“${node.name}”未配置可操作角色或人员`)
    if (!node.isInitial && !node.type) errors.push(`节点“${node.name}”未配置节点类型`)
    if (!node.isInitial && node.type === 'UPLOAD' && !(node.requiredAttachments || []).length) errors.push(`节点“${node.name}”未配置所需附件名称`)
    if (!node.isInitial && node.type === 'DOCUMENT' && !node.completedDocumentType) errors.push(`节点“${node.name}”未配置已完成单据类型`)
  })

  const dependencies = new Map(nodes.map(node => [node.id, node.predecessorIds || []]))
  const visiting = new Set()
  const visited = new Set()
  const visit = id => {
    if (visiting.has(id)) return true
    if (visited.has(id)) return false
    visiting.add(id)
    const cyclic = (dependencies.get(id) || []).some(visit)
    visiting.delete(id)
    visited.add(id)
    return cyclic
  }
  if (nodes.some(node => visit(node.id))) errors.push('节点前置关系形成循环依赖')
  return errors
}

export function getCurrentEnabledFlowVersion () {
  return clone(currentEnabledVersion())
}

export function getProcessNodesSnapshot (versionId) {
  return nodesForVersion(versionId)
}

export function getProcessConfig (versionId) {
  const version = resolveVersion(versionId)
  return Promise.resolve({
    version: clone(version),
    nodes: nodesForVersion(version && version.id),
    lanes: clone(laneDefinitions),
    participants: clone(participantOptions),
    documentTypes: clone(completedDocumentTypes),
    messageTemplates: clone(messageTemplates)
  })
}

export function listFlowVersions () {
  return Promise.resolve(clone(versionStore))
}

function nextVersionNo () {
  const minor = versionStore.reduce((max, version) => {
    const match = String(version.versionNo || '').match(/^V(\d+)\.(\d+)$/)
    return match ? Math.max(max, Number(match[2])) : max
  }, 0)
  return `V1.${minor + 1}`
}

export function getNextFlowVersionNo () {
  return nextVersionNo()
}

export function createFlowVersionDraft (baseVersionId, changeDescription) {
  const baseVersion = versionStore.find(version => version.id === baseVersionId) || currentEnabledVersion()
  if (!baseVersion) return Promise.reject(new Error('当前没有可复制的流程版本'))
  if (!String(changeDescription || '').trim()) return Promise.reject(new Error('请输入版本变更说明'))
  const id = `flow-v${Date.now()}`
  const version = {
    id,
    versionNo: nextVersionNo(),
    status: 'DRAFT',
    baseVersionId: baseVersion.id,
    changeDescription: String(changeDescription).trim(),
    createdBy: '当前用户',
    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    publisher: '',
    enabledAt: '',
    referencedProjectCount: 0
  }
  versionStore.push(version)
  versionNodeStore[id] = clone(versionNodeStore[baseVersion.id] || [])
  return Promise.resolve(clone(version))
}

export function publishFlowVersion (versionId) {
  const version = versionStore.find(item => item.id === versionId)
  if (!version) return Promise.reject(new Error('流程版本不存在'))
  if (version.status !== 'DRAFT') return Promise.reject(new Error('只有草稿版本可以发布并启用'))
  const errors = validateVersion(versionId)
  if (errors.length) return Promise.reject(new Error(`流程版本校验未通过：\n${errors.map(item => `- ${item}`).join('\n')}`))
  versionStore.forEach(item => {
    if (item.status === 'ENABLED') item.status = 'RETIRED'
  })
  version.status = 'ENABLED'
  version.publisher = '当前用户'
  version.enabledAt = new Date().toISOString().slice(0, 16).replace('T', ' ')
  return Promise.resolve(clone(version))
}

export function deleteFlowVersion (versionId) {
  const version = versionStore.find(item => item.id === versionId)
  if (!version) return Promise.reject(new Error('流程版本不存在'))
  if (version.status !== 'DRAFT') return Promise.reject(new Error('只有草稿版本可以删除'))
  if (version.referencedProjectCount > 0) return Promise.reject(new Error('该草稿版本已被项目引用，不能删除'))
  const index = versionStore.findIndex(item => item.id === versionId)
  versionStore.splice(index, 1)
  delete versionNodeStore[versionId]
  return Promise.resolve(clone(version))
}

export function saveProcessNode (node, options = {}) {
  const version = resolveVersion(options.versionId || node.flowVersionId)
  if (!version) return Promise.reject(new Error('当前没有可编辑的流程版本'))
  if (version.status !== 'DRAFT') return Promise.reject(new Error('当前版本为只读状态，请先新建草稿版本'))
  node = normalizeNode(node)
  const store = versionNodeStore[version.id] || (versionNodeStore[version.id] = [])
  if (node.isInitial && node.enabled && options.demoteExistingInitial) {
    store.forEach(item => {
      if (item.id !== node.id && item.isInitial) {
        item.isInitial = false
        item.type = item.type || 'UPLOAD'
        item.completionMode = item.type === 'DOCUMENT' ? 'DOCUMENT_SAVED' : 'EVIDENCE_SAVED'
        item.requiredAttachments = item.requiredAttachments || []
        item.enabled = false
      }
    })
  }
  const index = store.findIndex(item => item.id === node.id)
  if (index >= 0) store.splice(index, 1, clone(node))
  else store.push(clone(node))
  return Promise.resolve(clone(node))
}

export function toggleProcessNode (id, versionId) {
  const version = resolveVersion(versionId)
  if (!version) return Promise.reject(new Error('流程版本不存在'))
  if (version.status !== 'DRAFT') return Promise.reject(new Error('当前版本为只读状态，请先新建草稿版本'))
  const store = versionNodeStore[version.id] || []
  const node = store.find(item => item.id === id)
  if (!node) return Promise.reject(new Error('流程节点不存在'))
  node.enabled = !node.enabled
  return Promise.resolve(clone(node))
}

export function deleteProcessNode (id, versionId) {
  const version = resolveVersion(versionId)
  if (!version) return Promise.reject(new Error('流程版本不存在'))
  if (version.status !== 'DRAFT') return Promise.reject(new Error('当前版本为只读状态，请先新建草稿版本'))
  if (version.referencedProjectCount > 0) return Promise.reject(new Error('当前草稿版本已被项目引用，不能删除节点'))
  const store = versionNodeStore[version.id] || []
  const node = store.find(item => item.id === id)
  if (!node) return Promise.reject(new Error('流程节点不存在'))
  if (node.enabled) return Promise.reject(new Error('启用中的节点不能删除，请先停用节点'))
  if (node.isInitial && !store.some(item => item.id !== id && item.enabled && item.isInitial)) return Promise.reject(new Error('当前没有其他启用的初始节点，不能删除该节点'))
  const dependents = store.filter(item => item.id !== id && (item.predecessorIds || []).includes(id))
  if (dependents.length) return Promise.reject(new Error(`节点“${node.name}”仍被以下节点引用：${dependents.map(item => item.name).join('、')}，请先移除前置关系`))
  const index = store.findIndex(item => item.id === id)
  store.splice(index, 1)
  return Promise.resolve(clone(node))
}

export function listCompletedDocuments (typeCode, marketingProjectCode) {
  return Promise.resolve(clone(completedDocuments.filter(item =>
    (!typeCode || item.typeCode === typeCode) &&
    (!marketingProjectCode || item.marketingProjectCode === marketingProjectCode)
  )))
}
