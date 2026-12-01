export const currentUser = {
  id: 'user-001',
  name: '陈子铭',
  branchId: 'branch-nanjing',
  branchName: '南京分公司',
  roleCodes: ['PROJECT_OWNER', 'COMMERCIAL_MANAGER', 'GENERAL_OFFICE'],
  hasProjectNodeOperateButton: true
}

export const marketingProjects = [
  { marketingProjectCode: 'YX-2026-00018', marketingProjectName: '南京建邺智慧科技总部基地项目', enabled: true },
  { marketingProjectCode: 'YX-2026-00026', marketingProjectName: '苏州绿色建造示范项目', enabled: true },
  { marketingProjectCode: 'YX-2026-00035', marketingProjectName: '无锡装配式产业园项目', enabled: true },
  { marketingProjectCode: 'YX-2026-00042', marketingProjectName: '常州新能源产业基地项目', enabled: true }
]

export const branchPeople = [
  { id: 'p-01', name: '张三', department: '项目管理部' },
  { id: 'p-02', name: '李明', department: '工程管理部' },
  { id: 'p-03', name: '王芳', department: '商务法务部' },
  { id: 'p-04', name: '赵强', department: '工程管理部' },
  { id: 'p-05', name: '周宁', department: '商务法务部' },
  { id: 'p-06', name: '刘明', department: '项目管理部' }
]

export const participantOptions = [
  '分公司市场客户部',
  '分公司商务法务部',
  '分公司工程管理部',
  '分公司施工管理部',
  '分公司财务资金部',
  '分公司商务经理',
  '综合办公室',
  '项目经理',
  '项目负责人',
  '项目部负责人',
  '流程管理员',
  '张三（项目经理）',
  '李娜（商务法务）',
  '王芳（人力资源）'
]

export const operatorSubjectDefinitions = {
  '分公司市场客户部': { subjectType: 'ROLE', subjectId: 'MARKET_CUSTOMER_DEPT' },
  '分公司商务法务部': { subjectType: 'ROLE', subjectId: 'COMMERCIAL_LEGAL_DEPT' },
  '分公司工程管理部': { subjectType: 'ROLE', subjectId: 'ENGINEERING_DEPT' },
  '分公司施工管理部': { subjectType: 'ROLE', subjectId: 'CONSTRUCTION_DEPT' },
  '分公司财务资金部': { subjectType: 'ROLE', subjectId: 'FINANCE_DEPT' },
  '分公司商务经理': { subjectType: 'ROLE', subjectId: 'COMMERCIAL_MANAGER' },
  '综合办公室': { subjectType: 'ROLE', subjectId: 'GENERAL_OFFICE' },
  '项目经理': { subjectType: 'ROLE', subjectId: 'PROJECT_MANAGER' },
  '项目负责人': { subjectType: 'ROLE', subjectId: 'PROJECT_OWNER' },
  '项目部负责人': { subjectType: 'ROLE', subjectId: 'PROJECT_DEPARTMENT_LEAD' },
  '流程管理员': { subjectType: 'ROLE', subjectId: 'PROCESS_ADMIN' },
  '张三（项目经理）': { subjectType: 'USER', subjectId: 'p-01' },
  '李娜（商务法务）': { subjectType: 'USER', subjectId: 'p-05' },
  '王芳（人力资源）': { subjectType: 'USER', subjectId: 'p-03' }
}

export function createOperatorSubjects (operators = []) {
  return operators.map(name => ({
    ...(operatorSubjectDefinitions[name] || { subjectType: 'ROLE', subjectId: name }),
    subjectName: name
  }))
}

export const laneDefinitions = [
  { name: '营销前置', color: '#1677ff' },
  { name: '合同业务线', color: '#1686e8' },
  { name: '项目经理任命', color: '#16b8a6' },
  { name: '生产交底与局立项', color: '#f2a53b' },
  { name: '标价分离与两制', color: '#8a6de9' },
  { name: '财务资金与司库', color: '#ef6b78' }
]

export const completedDocumentTypes = [
  { code: 'CONTRACT_REVIEW', name: '承包合同评审单' },
  { code: 'BUREAU_PROJECT_SETUP', name: '局数字建造平台立项单' },
  { code: 'COMPANY_PROJECT_SETUP', name: '公司平台项目立项单' },
  { code: 'PROJECT_SEAL', name: '项目印章刻制申请单' },
  { code: 'PRICE_SEPARATION', name: '标价分离单' },
  { code: 'TWO_SYSTEMS', name: '两制签订审批单' },
  { code: 'SALARY_PACKAGE', name: '薪酬包干协议审批单' }
]

export const completedDocuments = [
  { id: 'doc-01', marketingProjectCode: 'YX-2026-00018', typeCode: 'CONTRACT_REVIEW', name: '承包合同评审单', code: 'HTPS-2026-00218', completedAt: '2026-07-18 16:20', owner: '李娜' },
  { id: 'doc-03', marketingProjectCode: 'YX-2026-00018', typeCode: 'COMPANY_PROJECT_SETUP', name: '公司平台项目立项单', code: 'XM-2026-00356', completedAt: '2026-07-16 14:30', owner: '王磊' },
  { id: 'doc-04', marketingProjectCode: 'YX-2026-00018', typeCode: 'TWO_SYSTEMS', name: '两制签订审批单', code: 'LZQD-2026-00086', completedAt: '2026-07-15 11:10', owner: '张凯' },
  { id: 'doc-05', marketingProjectCode: 'YX-2026-00018', typeCode: 'PROJECT_SEAL', name: '项目印章刻制申请单', code: 'YZKZ-2026-00031', completedAt: '2026-07-22 09:40', owner: '刘敏' },
  { id: 'doc-06', marketingProjectCode: 'YX-2026-00018', typeCode: 'SALARY_PACKAGE', name: '薪酬包干协议审批单', code: 'XCBG-2026-00019', completedAt: '2026-07-23 16:10', owner: '王芳' },
  { id: 'doc-07', marketingProjectCode: 'YX-2026-00018', typeCode: 'PRICE_SEPARATION', name: '标价分离单', code: 'BJF-2026-00052', completedAt: '2026-07-24 10:50', owner: '李娜' },
  { id: 'demo-doc-01', marketingProjectCode: 'DEMO-2026-CREATE', typeCode: 'CONTRACT_REVIEW', name: '承包合同评审单', code: 'DEMO-HTPS-001', completedAt: '2026-07-29 14:30', owner: '演示办理人' },
  { id: 'demo-doc-02', marketingProjectCode: 'DEMO-2026-CREATE', typeCode: 'COMPANY_PROJECT_SETUP', name: '公司平台项目立项单', code: 'DEMO-LX-001', completedAt: '2026-07-29 15:10', owner: '演示办理人' },
  { id: 'demo-doc-03', marketingProjectCode: 'DEMO-2026-CREATE', typeCode: 'TWO_SYSTEMS', name: '两制签订审批单', code: 'DEMO-LZ-001', completedAt: '2026-07-29 15:40', owner: '演示办理人' },
  { id: 'demo-doc-04', marketingProjectCode: 'DEMO-2026-CREATE', typeCode: 'PROJECT_SEAL', name: '项目印章刻制申请单', code: 'DEMO-YZ-001', completedAt: '2026-07-29 13:20', owner: '演示办理人' },
  { id: 'demo-doc-05', marketingProjectCode: 'DEMO-2026-CREATE', typeCode: 'SALARY_PACKAGE', name: '薪酬包干协议审批单', code: 'DEMO-XC-001', completedAt: '2026-07-29 16:10', owner: '演示办理人' },
  { id: 'demo-doc-06', marketingProjectCode: 'DEMO-2026-CREATE', typeCode: 'PRICE_SEPARATION', name: '标价分离单', code: 'DEMO-BJF-001', completedAt: '2026-07-29 15:55', owner: '演示办理人' }
]

export const messageTemplates = [
  { id: 'tpl-default', name: '默认节点完成通知' },
  { id: 'tpl-next-handler', name: '下一节点办理提醒' },
  { id: 'tpl-triangle-approved', name: '铁三角审批通过通知' }
]

export const processNodes = [
  {
    id: 'node-triangle',
    name: '项目铁三角参与重点项目投标',
    lane: '营销前置',
    isInitial: true,
    type: null,
    predecessorIds: [],
    operators: [],
    requiredAttachments: [],
    completedDocumentType: null,
    completionMode: 'APPROVAL_PASSED',
    noticeTargets: ['分公司市场客户部', '项目负责人'],
    messageTemplateId: 'tpl-triangle-approved',
    description: '提交重点项目投标申请并完成审批',
    enabled: true,
    order: 1
  },
  {
    id: 'node-opening',
    name: '开标申请（已领取中标通知书）',
    lane: '营销前置',
    isInitial: false,
    type: 'UPLOAD',
    predecessorIds: ['node-triangle'],
    operators: ['分公司市场客户部'],
    requiredAttachments: [{ id: 'opening-notice', name: '中标通知书', required: true }],
    completedDocumentType: null,
    completionMode: 'EVIDENCE_SAVED',
    noticeTargets: ['项目经理', '下一节点办理人'],
    messageTemplateId: 'tpl-next-handler',
    description: '上传中标通知书并推送通知',
    enabled: true,
    order: 2
  },
  {
    id: 'node-contract-negotiation',
    name: '承包合同谈判',
    lane: '合同业务线',
    isInitial: false,
    type: 'UPLOAD',
    predecessorIds: ['node-opening'],
    operators: ['分公司商务经理'],
    requiredAttachments: [{ id: 'contract-negotiation-file', name: '合同谈判文件', required: true }],
    completedDocumentType: null,
    completionMode: 'EVIDENCE_SAVED',
    noticeTargets: ['分公司商务法务部', '项目经理'],
    messageTemplateId: 'tpl-next-handler',
    description: '上传合同谈判文件',
    enabled: true,
    order: 1
  },
  {
    id: 'node-contract-review',
    name: '承包合同评审',
    lane: '合同业务线',
    isInitial: false,
    type: 'DOCUMENT',
    predecessorIds: ['node-contract-negotiation'],
    operators: ['分公司商务法务部'],
    requiredAttachments: [],
    completedDocumentType: 'CONTRACT_REVIEW',
    completionMode: 'DOCUMENT_SAVED',
    noticeTargets: ['项目经理'],
    messageTemplateId: 'tpl-default',
    description: '选择已完成的承包合同评审单',
    enabled: true,
    order: 2
  },
  {
    id: 'node-manager-appointment',
    name: '项目经理任命',
    lane: '项目经理任命',
    isInitial: false,
    type: 'UPLOAD',
    predecessorIds: ['node-opening'],
    operators: ['项目负责人'],
    requiredAttachments: [{ id: 'manager-appointment-file', name: '项目经理任命文件', required: true }],
    completedDocumentType: null,
    completionMode: 'EVIDENCE_SAVED',
    noticeTargets: ['项目经理', '项目部负责人'],
    messageTemplateId: 'tpl-default',
    description: '上传项目经理任命文件',
    enabled: true,
    order: 1
  },
  {
    id: 'node-project-department',
    name: '发文成立项目部',
    lane: '项目经理任命',
    isInitial: false,
    type: 'UPLOAD',
    predecessorIds: ['node-manager-appointment', 'node-contract-review'],
    operators: ['项目部负责人', '流程管理员'],
    requiredAttachments: [{ id: 'project-department-file', name: '项目部成立文件', required: true }],
    completedDocumentType: null,
    completionMode: 'EVIDENCE_SAVED',
    noticeTargets: ['项目经理', '下一节点办理人'],
    messageTemplateId: 'tpl-next-handler',
    description: '上传项目部成立文件',
    enabled: true,
    order: 2
  },
  {
    id: 'node-project-seal',
    name: '项目印章刻制',
    lane: '项目经理任命',
    isInitial: false,
    type: 'DOCUMENT',
    predecessorIds: ['node-project-department'],
    operators: ['综合办公室'],
    requiredAttachments: [],
    completedDocumentType: 'PROJECT_SEAL',
    completionMode: 'DOCUMENT_SAVED',
    noticeTargets: ['项目部负责人'],
    messageTemplateId: 'tpl-default',
    description: '选择系统中已完成的项目印章刻制申请单',
    enabled: true,
    order: 3
  },
  {
    id: 'node-handover',
    name: '中标交底',
    lane: '生产交底与局立项',
    isInitial: false,
    type: 'UPLOAD',
    predecessorIds: ['node-opening'],
    operators: ['分公司工程管理部'],
    requiredAttachments: [{ id: 'handover-file', name: '中标交底完成证明', required: true }],
    completedDocumentType: null,
    completionMode: 'EVIDENCE_SAVED',
    noticeTargets: ['项目负责人'],
    messageTemplateId: 'tpl-next-handler',
    description: '上传中标交底完成证明',
    enabled: true,
    order: 1
  },
  {
    id: 'node-bureau-setup',
    name: '项目立项（局数字建造平台）',
    lane: '生产交底与局立项',
    isInitial: false,
    type: 'UPLOAD',
    predecessorIds: ['node-handover'],
    operators: ['分公司工程管理部'],
    requiredAttachments: [{ id: 'bureau-setup-file', name: '局数字建造平台立项完成证明', required: true }],
    completedDocumentType: null,
    completionMode: 'EVIDENCE_SAVED',
    noticeTargets: ['分公司施工管理部'],
    messageTemplateId: 'tpl-default',
    description: '上传局数字建造平台立项完成证明',
    enabled: true,
    order: 2
  },
  {
    id: 'node-company-setup',
    name: '项目立项（管理平台）',
    lane: '生产交底与局立项',
    isInitial: false,
    type: 'DOCUMENT',
    predecessorIds: ['node-bureau-setup'],
    operators: ['分公司施工管理部'],
    requiredAttachments: [],
    completedDocumentType: 'COMPANY_PROJECT_SETUP',
    completionMode: 'DOCUMENT_SAVED',
    noticeTargets: ['项目部负责人', '流程管理员'],
    messageTemplateId: 'tpl-default',
    description: '选择已完成的公司平台项目立项单',
    enabled: true,
    order: 3
  },
  {
    id: 'node-price-separation',
    name: '标价分离',
    lane: '标价分离与两制',
    isInitial: false,
    type: 'DOCUMENT',
    predecessorIds: ['node-opening'],
    operators: ['分公司商务法务部'],
    requiredAttachments: [],
    completedDocumentType: 'PRICE_SEPARATION',
    completionMode: 'DOCUMENT_SAVED',
    noticeTargets: ['分公司商务经理', '项目经理'],
    messageTemplateId: 'tpl-next-handler',
    description: '选择系统中已完成的标价分离单',
    enabled: true,
    order: 1
  },
  {
    id: 'node-two-systems',
    name: '两制签订',
    lane: '标价分离与两制',
    isInitial: false,
    type: 'DOCUMENT',
    predecessorIds: ['node-price-separation'],
    operators: ['分公司商务经理'],
    requiredAttachments: [],
    completedDocumentType: 'TWO_SYSTEMS',
    completionMode: 'DOCUMENT_SAVED',
    noticeTargets: ['项目部负责人'],
    messageTemplateId: 'tpl-default',
    description: '选择已完成的两制签订审批单',
    enabled: true,
    order: 2
  },
  {
    id: 'node-salary-package',
    name: '薪酬包干协议签订',
    lane: '标价分离与两制',
    isInitial: false,
    type: 'DOCUMENT',
    predecessorIds: ['node-two-systems'],
    operators: ['项目部负责人'],
    requiredAttachments: [],
    completedDocumentType: 'SALARY_PACKAGE',
    completionMode: 'DOCUMENT_SAVED',
    noticeTargets: ['项目经理', '流程管理员'],
    messageTemplateId: 'tpl-default',
    description: '选择已完成的薪酬包干协议审批单',
    enabled: true,
    order: 3
  },
  {
    id: 'node-master-data',
    name: '机构主数据立项',
    lane: '财务资金与司库',
    isInitial: false,
    type: 'UPLOAD',
    predecessorIds: ['node-opening'],
    operators: ['分公司财务资金部'],
    requiredAttachments: [{ id: 'master-data-file', name: '机构主数据立项证明文件', required: true }],
    completedDocumentType: null,
    completionMode: 'EVIDENCE_SAVED',
    noticeTargets: ['资金部负责人'],
    messageTemplateId: 'tpl-next-handler',
    description: '上传机构主数据立项证明文件',
    enabled: true,
    order: 1
  },
  {
    id: 'node-treasury',
    name: '司库一体化立项',
    lane: '财务资金与司库',
    isInitial: false,
    type: 'UPLOAD',
    predecessorIds: ['node-master-data'],
    operators: ['分公司财务资金部'],
    requiredAttachments: [{ id: 'treasury-file', name: '司库一体化立项证明文件', required: true }],
    completedDocumentType: null,
    completionMode: 'EVIDENCE_SAVED',
    noticeTargets: ['项目部负责人'],
    messageTemplateId: 'tpl-default',
    description: '上传司库一体化立项证明文件',
    enabled: true,
    order: 2
  }
]

processNodes.forEach(node => {
  node.operatorSubjects = node.operatorSubjects || createOperatorSubjects(node.operators)
})

const cloneFlowNodes = nodes => JSON.parse(JSON.stringify(nodes))
const legacyFlowNodes = cloneFlowNodes(processNodes).concat({
  id: 'node-legacy-project-plan',
  name: '项目策划书审批',
  lane: '椤圭洰缁忕悊浠诲懡',
  isInitial: false,
  type: 'UPLOAD',
  predecessorIds: ['node-manager-appointment'],
  operators: ['项目负责人'],
  operatorSubjects: createOperatorSubjects(['项目负责人']),
  requiredAttachments: [{ id: 'legacy-project-plan-file', name: '项目策划书', required: true }],
  completedDocumentType: null,
  completionMode: 'EVIDENCE_SAVED',
  noticeTargets: ['项目部负责人'],
  messageTemplateId: 'tpl-default',
  description: 'V1.0 历史版本示例节点',
  enabled: true,
  order: 4
})
const draftFlowNodes = cloneFlowNodes(processNodes).concat({
  id: 'node-project-planning',
  name: '项目策划书审批',
  lane: '椤圭洰缁忕悊浠诲懡',
  isInitial: false,
  type: 'UPLOAD',
  predecessorIds: ['node-manager-appointment'],
  operators: ['项目负责人'],
  operatorSubjects: createOperatorSubjects(['项目负责人']),
  requiredAttachments: [{ id: 'project-planning-file', name: '项目策划书', required: true }],
  completedDocumentType: null,
  completionMode: 'EVIDENCE_SAVED',
  noticeTargets: ['项目部负责人'],
  messageTemplateId: 'tpl-default',
  description: 'V1.2 草稿示例节点',
  enabled: true,
  order: 4
})

export const flowVersions = [
  {
    id: 'flow-v1',
    versionNo: 'V1.0',
    status: 'RETIRED',
    baseVersionId: null,
    changeDescription: '初始流程版本',
    createdBy: '系统管理员',
    createdAt: '2026-07-01 09:00',
    publisher: '系统管理员',
    enabledAt: '2026-07-01 09:00',
    referencedProjectCount: 1
  },
  {
    id: 'flow-v2',
    versionNo: 'V1.1',
    status: 'ENABLED',
    baseVersionId: 'flow-v1',
    changeDescription: '完善节点办理人、附件和单据配置',
    createdBy: '流程管理员',
    createdAt: '2026-07-15 10:00',
    publisher: '流程管理员',
    enabledAt: '2026-07-15 10:30',
    referencedProjectCount: 3
  },
  {
    id: 'flow-v3',
    versionNo: 'V1.2',
    status: 'DRAFT',
    baseVersionId: 'flow-v2',
    changeDescription: '新增项目策划书审批节点',
    createdBy: '流程管理员',
    createdAt: '2026-07-29 14:00',
    publisher: '',
    enabledAt: '',
    referencedProjectCount: 0
  }
]

export const versionNodeConfigs = {
  'flow-v1': legacyFlowNodes,
  'flow-v2': cloneFlowNodes(processNodes),
  'flow-v3': draftFlowNodes
}

export const triangleApplications = [
  {
    id: 'triangle-001',
    flowVersionId: 'flow-v1',
    flowVersionNo: 'V1.0',
    marketingProjectCode: 'YX-2026-00018',
    marketingProjectName: '南京建邺智慧科技总部基地项目',
    branchId: 'branch-nanjing',
    branchName: '南京分公司',
    projectManager: { id: 'p-01', name: '张三' },
    chiefEngineer: { id: 'p-02', name: '李明' },
    commercialManager: { id: 'p-03', name: '王芳' },
    announcementPublishedAt: '2026-07-18 09:30',
    announcementFiles: [{ uid: 'file-001', name: '招标公告.pdf', status: 'done' }],
    approvalStatus: 'COMPLETED',
    submittedAt: '2026-07-18 10:00',
    approvalCompletedAt: '2026-07-18 16:20',
    createdBy: { id: 'user-001', name: '陈子铭' }
  },
  {
    id: 'triangle-002',
    flowVersionId: 'flow-v2',
    flowVersionNo: 'V1.1',
    marketingProjectCode: 'YX-2026-00026',
    marketingProjectName: '苏州绿色建造示范项目',
    branchId: 'branch-nanjing',
    branchName: '南京分公司',
    projectManager: { id: 'p-06', name: '刘明' },
    chiefEngineer: { id: 'p-04', name: '赵强' },
    commercialManager: { id: 'p-05', name: '周宁' },
    announcementPublishedAt: '2026-07-27 14:00',
    announcementFiles: [{ uid: 'file-002', name: '苏州项目招标公告.pdf', status: 'done' }],
    approvalStatus: 'PROCESSING',
    submittedAt: '2026-07-27 15:10',
    createdBy: { id: 'user-001', name: '陈子铭' }
  }
]

export const workspaceProjectSeeds = [
  {
    id: 'project-001',
    marketingProjectCode: 'YX-2026-00018',
    marketingProjectName: '南京建邺智慧科技总部基地项目',
    unit: '南京分公司',
    triangleApplicationId: 'triangle-001',
    flowVersionId: 'flow-v1',
    flowVersionNo: 'V1.0',
    manager: '张三',
    nodeRecordMap: {
      'node-triangle': {
        startedAt: '2026-07-18 10:00',
        completedAt: '2026-07-18 16:20',
        actualHandler: '系统审批',
        attachments: [{ name: '招标公告.pdf', requirementName: '招标公告附件' }],
        relatedDocument: null,
        remark: '重点项目投标申请审批通过'
      },
      'node-opening': {
        startedAt: '2026-07-18 16:20',
        completedAt: '2026-07-19 09:10',
        actualHandler: '陈子铭',
        attachments: [{ name: '南京建邺项目中标通知书.pdf', requirementName: '中标通知书' }],
        relatedDocument: null,
        remark: '已领取并上传中标通知书'
      },
      'node-contract-negotiation': {
        startedAt: '2026-07-19 09:10',
        completedAt: '2026-07-20 17:30',
        actualHandler: '分公司商务经理',
        attachments: [{ name: '承包合同谈判纪要.pdf', requirementName: '合同谈判文件' }],
        relatedDocument: null,
        remark: ''
      },
      'node-contract-review': {
        startedAt: '2026-07-20 17:30',
        completedAt: '2026-07-21 15:40',
        actualHandler: '李娜',
        attachments: [],
        relatedDocument: completedDocuments[0],
        remark: ''
      },
      'node-manager-appointment': {
        startedAt: '2026-07-19 09:10',
        completedAt: '2026-07-20 10:20',
        actualHandler: '项目负责人',
        attachments: [{ name: '项目经理任命文件.pdf', requirementName: '项目经理任命文件' }],
        relatedDocument: null,
        remark: ''
      },
      'node-project-department': {
        startedAt: '2026-07-21 15:40',
        completedAt: '2026-07-22 09:00',
        actualHandler: '项目部负责人',
        attachments: [{ name: '成立项目部文件.pdf', requirementName: '项目部成立文件' }],
        relatedDocument: null,
        remark: ''
      },
      'node-handover': {
        startedAt: '2026-07-19 09:10',
        completedAt: '2026-07-19 17:50',
        actualHandler: '分公司工程管理部',
        attachments: [{ name: '中标交底完成证明.pdf', requirementName: '中标交底完成证明' }],
        relatedDocument: null,
        remark: ''
      },
      'node-bureau-setup': {
        startedAt: '2026-07-19 17:50',
        completedAt: '2026-07-20 14:10',
        actualHandler: '赵强',
        attachments: [{ name: '局数字建造平台立项完成证明.pdf', requirementName: '局数字建造平台立项完成证明' }],
        relatedDocument: null,
        remark: ''
      },
      'node-company-setup': {
        startedAt: '2026-07-20 14:10',
        completedAt: '2026-07-21 11:30',
        actualHandler: '王磊',
        attachments: [],
        relatedDocument: completedDocuments[1],
        remark: ''
      },
      'node-master-data': {
        startedAt: '2026-07-19 09:10',
        completedAt: '2026-07-20 09:40',
        actualHandler: '分公司财务资金部',
        attachments: [{ name: '机构主数据立项证明.pdf', requirementName: '机构主数据立项证明文件' }],
        relatedDocument: null,
        remark: ''
      },
      'node-treasury': {
        startedAt: '2026-07-20 09:40',
        completedAt: '2026-07-21 16:30',
        actualHandler: '分公司财务资金部',
        attachments: [{ name: '司库一体化立项证明.pdf', requirementName: '司库一体化立项证明文件' }],
        relatedDocument: null,
        remark: ''
      }
    },
    nodeStateMap: {
      'node-triangle': 'COMPLETED',
      'node-opening': 'COMPLETED',
      'node-contract-negotiation': 'COMPLETED',
      'node-contract-review': 'COMPLETED',
      'node-manager-appointment': 'COMPLETED',
      'node-project-department': 'COMPLETED',
      'node-project-seal': 'IN_PROGRESS',
      'node-handover': 'COMPLETED',
      'node-bureau-setup': 'COMPLETED',
      'node-company-setup': 'COMPLETED',
      'node-price-separation': 'IN_PROGRESS',
      'node-master-data': 'COMPLETED',
      'node-treasury': 'COMPLETED'
    }
  },
  {
    id: 'project-002',
    marketingProjectCode: 'YX-2026-00026',
    marketingProjectName: '苏州绿色建造示范项目',
    unit: '南京分公司',
    triangleApplicationId: 'triangle-002',
    flowVersionId: 'flow-v2',
    flowVersionNo: 'V1.1',
    manager: '刘明',
    nodeRecordMap: {
      'node-triangle': {
        startedAt: '2026-07-27 15:10',
        completedAt: '',
        actualHandler: '陈子铭',
        attachments: [{ name: '苏州项目招标公告.pdf', requirementName: '招标公告附件' }],
        relatedDocument: null,
        remark: '审批中'
      }
    },
    nodeStateMap: {
      'node-triangle': 'IN_PROGRESS'
    }
  },
  {
    id: 'project-demo-create',
    marketingProjectCode: 'DEMO-2026-CREATE',
    marketingProjectName: '节点新增页面演示项目',
    unit: '南京分公司',
    triangleApplicationId: 'triangle-demo-create',
    flowVersionId: 'flow-v2',
    flowVersionNo: 'V1.1',
    manager: '演示项目经理',
    demoMode: 'ALL_ACTIONABLE',
    demoStartedAt: '2026-07-29 09:00',
    nodeRecordMap: {
      'node-triangle': {
        startedAt: '2026-07-28 09:00',
        completedAt: '2026-07-28 17:00',
        actualHandler: '系统审批',
        attachments: [{ name: '演示招标公告.pdf', requirementName: '招标公告附件' }],
        relatedDocument: null,
        remark: '初始节点已完成，其他节点均用于演示新增办理'
      }
    },
    nodeStateMap: Object.fromEntries(processNodes.map(node => [node.id, node.isInitial ? 'COMPLETED' : 'IN_PROGRESS']))
  },
  {
    id: 'project-demo-detail',
    marketingProjectCode: 'DEMO-2026-DETAIL',
    marketingProjectName: '节点详情页面演示项目',
    unit: '南京分公司',
    triangleApplicationId: 'triangle-demo-detail',
    flowVersionId: 'flow-v2',
    flowVersionNo: 'V1.1',
    manager: '演示项目经理',
    demoMode: 'ALL_COMPLETED',
    demoStartedAt: '2026-07-25 09:00',
    demoCompletedAt: '2026-07-28 18:00',
    nodeStateMap: Object.fromEntries(processNodes.map(node => [node.id, 'COMPLETED']))
  }
]
