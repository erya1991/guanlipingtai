import { currentUser, triangleApplications } from '../mock/flowMockData'
import { upsertProjectFromApplication } from './projectFlowService'
import { getCurrentEnabledFlowVersion } from './processConfigService'

const clone = value => JSON.parse(JSON.stringify(value))
let applicationStore = clone(triangleApplications)

export function listTriangleApplications (filters = {}) {
  const nameKeyword = (filters.marketingProjectName || '').trim()
  const codeKeyword = (filters.marketingProjectCode || '').trim()
  const submitterKeyword = (filters.submitter || '').trim()
  const [rangeStart, rangeEnd] = filters.announcementPublishedRange || []
  const toDateText = value => {
    if (!value) return ''
    if (typeof value === 'string') return value
    return typeof value.format === 'function' ? value.format('YYYY-MM-DD') : ''
  }
  const startDate = toDateText(rangeStart)
  const endDate = toDateText(rangeEnd)
  const list = applicationStore.filter(item => {
    const nameMatched = !nameKeyword || item.marketingProjectName.includes(nameKeyword)
    const codeMatched = !codeKeyword || item.marketingProjectCode.includes(codeKeyword)
    const branchMatched = !filters.branchName || item.branchName === filters.branchName
    const submitterMatched = !submitterKeyword || (item.createdBy && item.createdBy.name || '').includes(submitterKeyword)
    const publishedDate = (item.announcementPublishedAt || '').slice(0, 10)
    const dateMatched = (!startDate || publishedDate >= startDate) && (!endDate || publishedDate <= endDate)
    const statusMatched = !filters.approvalStatus || item.approvalStatus === filters.approvalStatus
    return nameMatched && codeMatched && branchMatched && submitterMatched && dateMatched && statusMatched
  })
  return Promise.resolve(clone(list))
}

export function findTriangleApplication (marketingProjectCode) {
  return Promise.resolve(clone(applicationStore.find(item => item.marketingProjectCode === marketingProjectCode)))
}

export function checkDuplicateApplication (marketingProjectCode, excludeId) {
  const exists = applicationStore.some(item => item.id !== excludeId && item.marketingProjectCode === marketingProjectCode && !['VOIDED', 'SUSPENDED'].includes(item.approvalStatus))
  return Promise.resolve(exists)
}

function buildApplication (form, status) {
  return {
    ...clone(form),
    id: form.id || `triangle-${Date.now()}`,
    branchId: currentUser.branchId,
    branchName: currentUser.branchName,
    approvalStatus: status,
    createdBy: clone(currentUser)
  }
}

export async function saveTriangleApplication (form) {
  const duplicated = await checkDuplicateApplication(form.marketingProjectCode, form.id)
  if (duplicated) throw new Error('该营销项目已存在有效的重点项目投标申请，请勿重复发起。')
  const application = buildApplication(form, 'DRAFT')
  application.savedAt = new Date().toISOString().slice(0, 16).replace('T', ' ')
  application.submittedAt = ''
  const index = applicationStore.findIndex(item => item.id === application.id)
  if (index >= 0) applicationStore.splice(index, 1, application)
  else applicationStore.unshift(application)
  return clone(application)
}

export async function submitTriangleApplication (id) {
  const application = applicationStore.find(item => item.id === id)
  if (!application) throw new Error('申请记录不存在')
  if (application.approvalStatus !== 'DRAFT') throw new Error('当前申请状态不允许提交审批')
  if (!application.flowVersionId) {
    const enabledVersion = getCurrentEnabledFlowVersion()
    if (!enabledVersion) throw new Error('当前没有启用的流程版本，暂不能提交审批')
    application.flowVersionId = enabledVersion.id
    application.flowVersionNo = enabledVersion.versionNo
  }
  application.approvalStatus = 'PROCESSING'
  application.submittedAt = new Date().toISOString().slice(0, 16).replace('T', ' ')
  await upsertProjectFromApplication(application)
  return clone(application)
}
