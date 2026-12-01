<template>
  <section class="page-card triangle-page">
    <div class="page-heading">
      <div>
        <h1>重点项目投标申请</h1>
        <p>选择营销项目，维护项目铁三角人选；保存后可在列表中提交审批</p>
      </div>
      <a-button type="primary" @click="openCreate">
        <a-icon type="plus" /> 新增申请
      </a-button>
    </div>

    <div class="triangle-search">
      <div class="triangle-search-item">
        <span class="triangle-search-label">营销项目名称</span>
        <a-input v-model="filters.marketingProjectName" allow-clear placeholder="请输入项目名称">
          <a-icon slot="prefix" type="search" />
        </a-input>
      </div>
      <div class="triangle-search-item">
        <span class="triangle-search-label">营销项目编码</span>
        <a-input v-model="filters.marketingProjectCode" allow-clear placeholder="请输入项目编码" />
      </div>
      <div class="triangle-search-item">
        <span class="triangle-search-label">所属分公司</span>
        <a-select v-model="filters.branchName" allow-clear placeholder="请选择分公司" style="width:100%">
          <a-select-option v-for="branch in branchOptions" :key="branch" :value="branch">{{ branch }}</a-select-option>
        </a-select>
      </div>
      <div class="triangle-search-item">
        <span class="triangle-search-label">提交人</span>
        <a-input v-model="filters.submitter" allow-clear placeholder="请输入提交人" />
      </div>
      <div class="triangle-search-item triangle-search-date">
        <span class="triangle-search-label">招标公告发布时间</span>
        <a-range-picker v-model="filters.announcementPublishedRange" format="YYYY-MM-DD" style="width:100%" />
      </div>
      <div class="triangle-search-item">
        <span class="triangle-search-label">审批状态</span>
        <a-select v-model="filters.approvalStatus" allow-clear placeholder="请选择审批状态" style="width:100%">
          <a-select-option v-for="status in approvalStatusOptions" :key="status.value" :value="status.value">{{ status.label }}</a-select-option>
        </a-select>
      </div>
      <div class="triangle-search-actions">
        <a-button type="primary" @click="loadApplications"><a-icon type="search" /> 查询</a-button>
        <a-button @click="resetFilters"><a-icon type="reload" /> 重置</a-button>
      </div>
    </div>

    <a-alert
      v-if="focusedCode"
      type="info"
      show-icon
      closable
      :message="`已从项目工作台定位营销项目：${focusedCode}`"
      class="triangle-focus-alert"
      @close="$emit('clear-focus')"
    />

    <a-table
      :columns="columns"
      :data-source="applications"
      row-key="id"
      bordered
      size="middle"
      :loading="loading"
      :pagination="{ pageSize: 8 }"
      :row-class-name="record => record.marketingProjectCode === focusedCode ? 'focused-row' : ''"
      :scroll="{ x: 1500 }"
    >
      <template slot="emptyText">
        <a-empty description="暂无重点项目投标申请" />
      </template>
      <template slot="project" slot-scope="record">
        <div class="triangle-project-name">{{ record.marketingProjectName }}</div>
      </template>
      <template slot="person" slot-scope="person">{{ person ? person.name : '—' }}</template>
      <template slot="status" slot-scope="status">
        <a-tag :color="statusMeta(status).color">{{ statusMeta(status).label }}</a-tag>
      </template>
      <template slot="flowVersion" slot-scope="versionNo">{{ versionNo || '提交审批后关联' }}</template>
      <template slot="actions" slot-scope="record">
        <a-button type="link" size="small" @click="openDetail(record)">查看</a-button>
        <a-button type="link" size="small" @click="openApprovalDetail(record)">审批详情</a-button>
        <a-popconfirm v-if="record.approvalStatus === 'DRAFT'" title="确认提交该申请审批？" @confirm="submitApproval(record)">
          <a-button type="link" size="small">提交审批</a-button>
        </a-popconfirm>
      </template>
    </a-table>

    <a-modal
      title="选择营销项目"
      :visible="projectPickerVisible"
      width="900px"
      :footer="null"
      @cancel="closeProjectPicker"
    >
      <div class="project-picker-search">
        <div class="project-picker-search-item">
          <span class="project-picker-search-label">营销项目名称</span>
          <a-input v-model="projectPickerFilters.marketingProjectName" allow-clear placeholder="请输入项目名称" @pressEnter="searchProjectPicker">
            <a-icon slot="prefix" type="search" />
          </a-input>
        </div>
        <div class="project-picker-search-item">
          <span class="project-picker-search-label">营销项目编码</span>
          <a-input v-model="projectPickerFilters.marketingProjectCode" allow-clear placeholder="请输入项目编码" @pressEnter="searchProjectPicker" />
        </div>
        <div class="project-picker-search-actions">
          <a-button type="primary" :loading="projectPickerLoading" @click="searchProjectPicker"><a-icon type="search" /> 查询</a-button>
          <a-button @click="resetProjectPicker"><a-icon type="reload" /> 重置</a-button>
        </div>
      </div>

      <div v-if="selectedMarketingProject" class="project-picker-selected">
        已选择：<b>{{ selectedMarketingProject.marketingProjectName }}</b>（{{ selectedMarketingProject.marketingProjectCode }}）
      </div>

      <a-table
        class="project-picker-table"
        :columns="projectPickerColumns"
        :data-source="projectPickerRecords"
        row-key="marketingProjectCode"
        bordered
        size="middle"
        :loading="projectPickerLoading"
        :pagination="projectPickerPagination"
        @change="handleProjectPickerTableChange"
      >
        <template slot="emptyText">
          <a-empty description="暂无符合条件的营销项目" />
        </template>
        <template slot="select" slot-scope="record">
          <a-radio :checked="selectedMarketingProjectCode === record.marketingProjectCode" @change="selectMarketingProject(record)">选择</a-radio>
        </template>
      </a-table>

      <div class="project-picker-footer">
        <a-button @click="closeProjectPicker">取消</a-button>
        <a-button type="primary" :disabled="!selectedMarketingProject" @click="confirmProjectSelection">下一步</a-button>
      </div>
    </a-modal>

    <a-modal
      :title="form.id ? '修改重点项目投标申请' : '新增重点项目投标申请'"
      :visible="formVisible"
      width="760px"
      ok-text="保存"
      cancel-text="取消"
      :confirm-loading="submitting"
      @ok="saveApplication"
      @cancel="formVisible = false"
    >
      <a-form-model ref="applicationForm" :model="form" :rules="rules" layout="vertical" class="triangle-form">
        <a-row :gutter="18">
          <a-col :span="12"><a-form-model-item label="营销项目名称"><a-input v-model="form.marketingProjectName" disabled /></a-form-model-item></a-col>
          <a-col :span="12"><a-form-model-item label="营销项目编码"><a-input v-model="form.marketingProjectCode" disabled /></a-form-model-item></a-col>
          <a-col :span="12"><a-form-model-item label="所属分公司"><a-input :value="currentUser.branchName" disabled /></a-form-model-item></a-col>
          <a-col :span="12">
            <a-form-model-item prop="projectManagerId">
              <template slot="label">项目经理人选 <a-tooltip :trigger="['click']" title="由分公司生产副总在审批时填写。"><a-icon type="question-circle" class="field-help-icon" /></a-tooltip></template>
              <a-select v-model="form.projectManagerId" placeholder="审批时由分公司生产副总填写"><a-select-option v-for="person in people" :key="person.id" :value="person.id">{{ person.name }}（{{ person.department }}）</a-select-option></a-select>
            </a-form-model-item>
          </a-col>
          <a-col :span="12">
            <a-form-model-item prop="chiefEngineerId">
              <template slot="label">项目总工程师人选 <a-tooltip :trigger="['click']" title="由分公司总工程师在审批时填写。"><a-icon type="question-circle" class="field-help-icon" /></a-tooltip></template>
              <a-select v-model="form.chiefEngineerId" placeholder="审批时由分公司总工程师填写"><a-select-option v-for="person in people" :key="person.id" :value="person.id">{{ person.name }}（{{ person.department }}）</a-select-option></a-select>
            </a-form-model-item>
          </a-col>
          <a-col :span="12">
            <a-form-model-item prop="commercialManagerId">
              <template slot="label">项目商务经理人选 <a-tooltip :trigger="['click']" title="由分公司总经济师在审批时填写。"><a-icon type="question-circle" class="field-help-icon" /></a-tooltip></template>
              <a-select v-model="form.commercialManagerId" placeholder="审批时由分公司总经济师填写"><a-select-option v-for="person in people" :key="person.id" :value="person.id">{{ person.name }}（{{ person.department }}）</a-select-option></a-select>
            </a-form-model-item>
          </a-col>
          <a-col :span="12"><a-form-model-item label="招标公告发布时间" prop="announcementPublishedAt"><a-date-picker v-model="form.announcementPublishedAt" show-time format="YYYY-MM-DD HH:mm" value-format="YYYY-MM-DD HH:mm" style="width:100%" /></a-form-model-item></a-col>
          <a-col :span="24">
            <a-form-model-item label="招标公告附件" required>
              <a-upload-dragger :file-list="form.announcementFiles" :before-upload="beforeUpload" @remove="removeFile">
                <p class="ant-upload-drag-icon"><a-icon type="inbox" /></p>
                <p>点击或拖拽招标公告附件到此区域</p>
              </a-upload-dragger>
            </a-form-model-item>
          </a-col>
        </a-row>
      </a-form-model>
    </a-modal>

    <a-drawer title="重点项目投标申请详情" width="560" :visible="detailVisible" @close="detailVisible = false">
      <a-descriptions v-if="detailRecord" bordered :column="1" size="small">
        <a-descriptions-item label="营销项目">{{ detailRecord.marketingProjectName }}</a-descriptions-item>
        <a-descriptions-item label="营销项目编码">{{ detailRecord.marketingProjectCode }}</a-descriptions-item>
        <a-descriptions-item label="所属分公司">{{ detailRecord.branchName }}</a-descriptions-item>
        <a-descriptions-item label="项目经理">{{ personName(detailRecord.projectManager) }}</a-descriptions-item>
        <a-descriptions-item label="项目总工程师">{{ personName(detailRecord.chiefEngineer) }}</a-descriptions-item>
        <a-descriptions-item label="项目商务经理">{{ personName(detailRecord.commercialManager) }}</a-descriptions-item>
        <a-descriptions-item label="招标公告发布时间">{{ detailRecord.announcementPublishedAt }}</a-descriptions-item>
        <a-descriptions-item label="审批状态"><a-tag :color="statusMeta(detailRecord.approvalStatus).color">{{ statusMeta(detailRecord.approvalStatus).label }}</a-tag></a-descriptions-item>
        <a-descriptions-item label="流程版本">{{ detailRecord.flowVersionNo || '提交审批后关联' }}</a-descriptions-item>
        <a-descriptions-item label="提交时间">{{ detailRecord.submittedAt }}</a-descriptions-item>
        <a-descriptions-item label="附件">{{ detailRecord.announcementFiles.map(file => file.name).join('、') || '—' }}</a-descriptions-item>
      </a-descriptions>
    </a-drawer>

    <a-modal title="审批详情" :visible="approvalVisible" :footer="null" width="620px" @cancel="approvalVisible = false">
      <a-descriptions v-if="approvalRecord" bordered :column="2" size="small" class="approval-summary">
        <a-descriptions-item label="营销项目" :span="2">{{ approvalRecord.marketingProjectName }}</a-descriptions-item>
        <a-descriptions-item label="营销项目编码">{{ approvalRecord.marketingProjectCode }}</a-descriptions-item>
        <a-descriptions-item label="审批状态"><a-tag :color="statusMeta(approvalRecord.approvalStatus).color">{{ statusMeta(approvalRecord.approvalStatus).label }}</a-tag></a-descriptions-item>
        <a-descriptions-item label="流程版本">{{ approvalRecord.flowVersionNo || '提交审批后关联' }}</a-descriptions-item>
      </a-descriptions>
      <a-divider>审批流转记录</a-divider>
      <a-timeline v-if="approvalRecord">
        <a-timeline-item v-for="step in approvalSteps(approvalRecord)" :key="step.key" :color="step.color">
          <div class="approval-step-title">{{ step.title }} <a-tag>{{ step.status }}</a-tag></div>
          <div class="approval-step-meta">处理人：{{ step.handler }}　时间：{{ step.time }}</div>
          <div v-if="step.comment" class="approval-step-comment">审批意见：{{ step.comment }}</div>
        </a-timeline-item>
      </a-timeline>
    </a-modal>
  </section>
</template>

<script>
import { branchPeople, currentUser } from '../mock/flowMockData'
import { listMarketingProjects } from '../services/marketingProjectService'
import {
  listTriangleApplications,
  saveTriangleApplication,
  submitTriangleApplication
} from '../services/triangleApplicationService'

const emptyForm = () => ({
  id: '',
  marketingProjectCode: undefined,
  marketingProjectName: '',
  projectManagerId: undefined,
  chiefEngineerId: undefined,
  commercialManagerId: undefined,
  announcementPublishedAt: '',
  announcementFiles: []
})

export default {
  name: 'IronTriangleApplication',
  props: {
    focusedCode: { type: String, default: '' }
  },
  data () {
    return {
      currentUser,
      people: branchPeople,
      loading: false,
      submitting: false,
      projectPickerVisible: false,
      projectPickerLoading: false,
      projectPickerRequestId: 0,
      projectPickerRecords: [],
      projectPickerFilters: {
        marketingProjectName: '',
        marketingProjectCode: ''
      },
      projectPickerPagination: {
        current: 1,
        pageSize: 8,
        total: 0,
        showSizeChanger: false,
        showTotal: total => `共 ${total} 条`
      },
      selectedMarketingProject: null,
      selectedMarketingProjectCode: undefined,
      formVisible: false,
      detailVisible: false,
      detailRecord: null,
      approvalVisible: false,
      approvalRecord: null,
      approvalStatusOptions: [
        { value: 'DRAFT', label: '待提交' },
        { value: 'PROCESSING', label: '处理中' },
        { value: 'COMPLETED', label: '已完成' },
        { value: 'VOIDED', label: '已作废' },
        { value: 'SUSPENDED', label: '已挂起' }
      ],
      filters: {
        marketingProjectName: '',
        marketingProjectCode: '',
        branchName: undefined,
        submitter: '',
        announcementPublishedRange: [],
        approvalStatus: undefined
      },
      applications: [],
      form: emptyForm(),
      rules: {
        announcementPublishedAt: [{ required: true, message: '请选择招标公告发布时间' }]
      },
      columns: [
        { title: '营销项目名称', key: 'project', scopedSlots: { customRender: 'project' }, width: 230 },
        { title: '营销项目编码', dataIndex: 'marketingProjectCode', width: 170 },
        { title: '所属分公司', dataIndex: 'branchName', width: 120 },
        { title: '项目经理人选', dataIndex: 'projectManager', scopedSlots: { customRender: 'person' }, width: 120 },
        { title: '项目总工程师人选', dataIndex: 'chiefEngineer', scopedSlots: { customRender: 'person' }, width: 145 },
        { title: '项目商务经理人选', dataIndex: 'commercialManager', scopedSlots: { customRender: 'person' }, width: 145 },
        { title: '招标公告发布时间', dataIndex: 'announcementPublishedAt', width: 165 },
        { title: '审批状态', dataIndex: 'approvalStatus', scopedSlots: { customRender: 'status' }, width: 100 },
        { title: '流程版本', dataIndex: 'flowVersionNo', scopedSlots: { customRender: 'flowVersion' }, width: 110 },
        { title: '提交时间', dataIndex: 'submittedAt', width: 165 },
        { title: '操作', key: 'actions', scopedSlots: { customRender: 'actions' }, width: 150 }
      ],
      projectPickerColumns: [
        { title: '营销项目名称', dataIndex: 'marketingProjectName', key: 'marketingProjectName', ellipsis: true },
        { title: '营销项目编码', dataIndex: 'marketingProjectCode', key: 'marketingProjectCode', width: 190 },
        { title: '选择', key: 'select', scopedSlots: { customRender: 'select' }, width: 90, align: 'center' }
      ]
    }
  },
  computed: {
    branchOptions () {
      return Array.from(new Set(this.applications.map(item => item.branchName).concat(this.currentUser.branchName).filter(Boolean)))
    }
  },
  watch: {
    focusedCode: {
      immediate: true,
      handler (value) {
        if (value) {
          this.filters.marketingProjectCode = value
          this.loadApplications().then(() => {
            const record = this.applications.find(item => item.marketingProjectCode === value)
            if (record) this.openDetail(record)
          })
        }
      }
    }
  },
  created () {
    this.loadApplications()
  },
  methods: {
    personName (person) {
      return person && person.name ? person.name : '待审批填写'
    },
    statusMeta (status) {
      return {
        DRAFT: { label: '待提交', color: 'default' },
        PROCESSING: { label: '处理中', color: 'blue' },
        COMPLETED: { label: '已完成', color: 'green' },
        VOIDED: { label: '已作废', color: 'red' },
        SUSPENDED: { label: '已挂起', color: 'orange' }
      }[status] || { label: status, color: 'default' }
    },
    async loadApplications () {
      this.loading = true
      try {
        this.applications = await listTriangleApplications(this.filters)
      } finally {
        this.loading = false
      }
    },
    resetFilters () {
      this.filters = {
        marketingProjectName: '',
        marketingProjectCode: '',
        branchName: undefined,
        submitter: '',
        announcementPublishedRange: [],
        approvalStatus: undefined
      }
      this.$emit('clear-focus')
      this.loadApplications()
    },
    async loadProjectPickerProjects (page = 1) {
      const requestId = ++this.projectPickerRequestId
      this.projectPickerLoading = true
      try {
        const result = await listMarketingProjects({
          ...this.projectPickerFilters,
          page,
          pageSize: this.projectPickerPagination.pageSize
        })
        if (requestId !== this.projectPickerRequestId) return
        this.projectPickerRecords = result.records
        this.projectPickerPagination.current = result.page
        this.projectPickerPagination.total = result.total
      } catch (error) {
        if (requestId === this.projectPickerRequestId) this.$message.error('营销项目查询失败，请重试')
      } finally {
        if (requestId === this.projectPickerRequestId) this.projectPickerLoading = false
      }
    },
    handleProjectPickerTableChange (pagination) {
      this.loadProjectPickerProjects(pagination.current)
    },
    searchProjectPicker () {
      this.selectedMarketingProject = null
      this.selectedMarketingProjectCode = undefined
      this.projectPickerPagination.current = 1
      this.loadProjectPickerProjects(1)
    },
    resetProjectPicker () {
      this.projectPickerFilters = {
        marketingProjectName: '',
        marketingProjectCode: ''
      }
      this.projectPickerPagination.total = 0
      this.searchProjectPicker()
    },
    selectMarketingProject (project) {
      this.selectedMarketingProject = project
      this.selectedMarketingProjectCode = project.marketingProjectCode
    },
    closeProjectPicker () {
      this.projectPickerVisible = false
    },
    confirmProjectSelection () {
      if (!this.selectedMarketingProject) return this.$message.warning('请选择营销项目')
      this.form = {
        ...emptyForm(),
        marketingProjectName: this.selectedMarketingProject.marketingProjectName,
        marketingProjectCode: this.selectedMarketingProject.marketingProjectCode
      }
      this.projectPickerVisible = false
      this.formVisible = true
      this.$nextTick(() => this.$refs.applicationForm && this.$refs.applicationForm.clearValidate())
    },
    openCreate () {
      this.form = emptyForm()
      this.projectPickerVisible = true
      this.resetProjectPicker()
    },
    openDetail (record) {
      this.detailRecord = record
      this.detailVisible = true
    },
    openApprovalDetail (record) {
      this.approvalRecord = record
      this.approvalVisible = true
    },
    approvalSteps (record) {
      const isDraft = record.approvalStatus === 'DRAFT'
      const isCompleted = record.approvalStatus === 'COMPLETED'
      return [
        {
          key: 'submit',
          title: isDraft ? '保存申请' : '提交审批',
          status: isDraft ? '已保存' : '已完成',
          color: isDraft ? 'gray' : 'green',
          handler: record.createdBy && record.createdBy.name ? record.createdBy.name : '—',
          time: record.savedAt || record.submittedAt || '—',
          comment: isDraft ? '申请已保存，尚未提交审批' : '申请已提交至审批工作流'
        },
        {
          key: 'workflow',
          title: '审批处理',
          status: isDraft ? '待提交' : (isCompleted ? '已完成' : this.statusMeta(record.approvalStatus).label),
          color: isDraft ? 'gray' : (isCompleted ? 'green' : 'blue'),
          handler: '审批工作流',
          time: isDraft ? '—' : (record.approvalCompletedAt || (isCompleted ? '—' : '处理中')),
          comment: isDraft ? '请在列表操作栏提交审批' : (isCompleted ? '审批通过' : '当前由外部工作流系统处理')
        }
      ]
    },
    beforeUpload (file) {
      this.form.announcementFiles = [...this.form.announcementFiles, file]
      return false
    },
    removeFile (file) {
      this.form.announcementFiles = this.form.announcementFiles.filter(item => item.uid !== file.uid)
      return false
    },
    saveApplication () {
      this.$refs.applicationForm.validate(async valid => {
        if (!valid) return
        if (!this.form.marketingProjectCode) return this.$message.warning('请选择营销项目')
        if (!this.form.announcementFiles.length) return this.$message.warning('请上传招标公告附件')
        this.submitting = true
        try {
          const person = id => this.people.find(item => item.id === id)
          await saveTriangleApplication({
            ...this.form,
            projectManager: person(this.form.projectManagerId),
            chiefEngineer: person(this.form.chiefEngineerId),
            commercialManager: person(this.form.commercialManagerId)
          })
          this.formVisible = false
          this.$message.success('申请已保存，请在列表操作栏提交审批')
          await this.loadApplications()
        } catch (error) {
          this.$message.error(error.message || '申请保存失败')
        } finally {
          this.submitting = false
        }
      })
    },
    async submitApproval (record) {
      try {
        await submitTriangleApplication(record.id)
        this.$message.success('申请已提交审批，项目已进入工作台')
        await this.loadApplications()
        this.$emit('workspace-changed')
      } catch (error) {
        this.$message.error(error.message || '提交审批失败')
      }
    },
  }
}
</script>
