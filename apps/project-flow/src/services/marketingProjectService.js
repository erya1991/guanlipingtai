import { marketingProjects } from '../mock/flowMockData'

const clone = value => JSON.parse(JSON.stringify(value))

export function listMarketingProjects ({ marketingProjectName = '', marketingProjectCode = '', page = 1, pageSize = 8 } = {}) {
  const nameKeyword = marketingProjectName.trim().toLowerCase()
  const codeKeyword = marketingProjectCode.trim().toLowerCase()
  const currentPage = Math.max(1, Number(page) || 1)
  const currentPageSize = Math.max(1, Number(pageSize) || 8)
  const matchedProjects = marketingProjects.filter(item => {
    if (!item.enabled) return false
    const nameMatched = !nameKeyword || item.marketingProjectName.toLowerCase().includes(nameKeyword)
    const codeMatched = !codeKeyword || item.marketingProjectCode.toLowerCase().includes(codeKeyword)
    return nameMatched && codeMatched
  })
  const start = (currentPage - 1) * currentPageSize

  return Promise.resolve({
    records: clone(matchedProjects.slice(start, start + currentPageSize)),
    total: matchedProjects.length,
    page: currentPage,
    pageSize: currentPageSize
  })
}

// 保留旧的关键字查询方法，兼容尚未迁移的调用方；新增申请页面使用上面的分页服务。
export function searchMarketingProjects (keyword = '') {
  const normalized = keyword.trim().toLowerCase()
  const list = marketingProjects.filter(item => item.enabled && (!normalized || `${item.marketingProjectCode}${item.marketingProjectName}`.toLowerCase().includes(normalized)))
  return Promise.resolve(clone(list))
}
