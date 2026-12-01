<template>
  <a-modal
    :title="modalTitle"
    :visible="visible"
    width="680px"
    :ok-text="mode === 'CREATE' ? '提交完成' : '关闭'"
    cancel-text="取消"
    :confirm-loading="submitting"
    :cancel-button-props="{ style: { display: mode === 'DETAIL' ? 'none' : '' } }"
    @ok="handleOk"
    @cancel="$emit('cancel')"
  >
    <a-alert
      v-if="mode === 'CREATE'"
      message="提交后节点将更新为已完成，并自动检查后续节点。"
      type="info"
      show-icon
      class="node-record-alert"
    />

    <div class="node-record-fields">
      <div class="node-record-field"><span>项目</span><div>{{ project.name || '—' }}</div></div>
      <div class="node-record-field"><span>节点名称</span><div>{{ node.name || '—' }}</div></div>
      <div class="node-record-field">
        <span>责任人</span>
        <div>
          <span v-if="node.operators && node.operators.length" class="participant-tags">
            <a-tag v-for="target in node.operators" :key="target" color="blue">{{ target }}</a-tag>
          </span>
          <span v-else>{{ node.isInitial ? '系统审批' : '待配置' }}</span>
        </div>
      </div>
      <div class="node-record-field"><span>实际处理人</span><div>{{ actualHandler }}</div></div>
      <div class="node-record-field"><span>节点开始时间</span><div>{{ node.startedAt || '—' }}</div></div>
      <div v-if="mode === 'DETAIL'" class="node-record-field"><span>业务完成时间</span><div>{{ node.businessCompletedAt || '—' }}</div></div>
      <div v-if="mode === 'DETAIL'" class="node-record-field"><span>平台更新完成时间</span><div>{{ node.platformUpdatedAt || '—' }}</div></div>
    </div>

    <template v-if="mode === 'CREATE'">
      <a-form-model :model="form" layout="vertical" class="modal-form node-record-form">
        <template v-if="node.type === 'UPLOAD'">
          <a-form-model-item label="业务完成时间" required>
            <a-date-picker
              v-model="form.businessCompletedAt"
              show-time
              value-format="YYYY-MM-DD HH:mm"
              format="YYYY-MM-DD HH:mm"
              placeholder="请选择附件对应业务实际完成的日期和时间"
              style="width: 100%"
            />
          </a-form-model-item>
          <div class="node-record-section-title">办理附件</div>
          <a-form-model-item
            v-for="requirement in attachmentRequirements"
            :key="requirement.id"
            :label="requirement.name"
            :required="requirement.required !== false"
          >
            <a-upload-dragger
              :file-list="fileLists[requirement.id] || []"
              :before-upload="file => beforeUpload(requirement.id, file)"
              @remove="() => removeFile(requirement.id)"
            >
              <p class="ant-upload-drag-icon"><a-icon type="inbox" /></p>
              <p>点击或拖拽上传“{{ requirement.name }}”</p>
            </a-upload-dragger>
          </a-form-model-item>
        </template>

        <a-form-model-item v-if="node.type === 'DOCUMENT'" label="关联单据" required>
          <div class="document-query-row">
            <a-alert
              :message="`按当前营销项目查询“${documentTypeName}”类型的已完成单据`"
              type="info"
              show-icon
              class="document-select-alert"
            />
            <a-button type="primary" :loading="documentLoading" @click="$emit('query-documents')">
              <a-icon type="search" /> 查询项目单据
            </a-button>
          </div>
          <a-radio-group v-model="form.documentId" class="document-radio-list">
            <a-radio v-for="document in documents" :key="document.id" :value="document.id">
              <b>{{ document.name }}</b>
              <span>{{ document.code }} · {{ document.completedAt }} · {{ document.owner }}</span>
            </a-radio>
          </a-radio-group>
          <a-empty v-if="!documentsQueried" description="请先查询当前项目的已完成单据" />
          <a-empty v-else-if="!documents.length" description="当前项目暂无符合条件的已完成单据" />
          <div v-if="selectedDocument" class="document-business-time">
            业务完成时间：{{ selectedDocument.completedAt }}（自动取所选单据审批完成时间）
          </div>
        </a-form-model-item>

        <a-form-model-item label="备注">
          <a-textarea v-model="form.remark" :rows="3" placeholder="请输入办理说明（可选）" />
        </a-form-model-item>
      </a-form-model>
    </template>

    <template v-else>
      <div class="node-record-detail">
        <div class="node-record-section-title">附件</div>
        <a-list v-if="node.attachments && node.attachments.length" size="small" bordered :data-source="node.attachments">
          <a-list-item slot="renderItem" slot-scope="attachment">
            <span><a-icon type="paper-clip" /> {{ attachment.name }}</span>
            <a>查看</a>
          </a-list-item>
        </a-list>
        <a-empty v-else :image="simpleImage" description="无上传附件" />

        <template v-if="node.type === 'DOCUMENT'">
          <div class="node-record-section-title document-detail-title">关联单据</div>
          <div class="node-record-fields compact">
            <div class="node-record-field"><span>单据名称</span><div>{{ node.relatedDocument ? node.relatedDocument.name : '—' }}</div></div>
            <div class="node-record-field"><span>单据编号</span><div>{{ node.relatedDocument ? node.relatedDocument.code : '—' }}</div></div>
          </div>
        </template>

        <div class="node-record-section-title document-detail-title">办理备注</div>
        <div class="node-record-remark">{{ node.remark || '暂无' }}</div>
      </div>
    </template>
  </a-modal>
</template>

<script>
import { Empty } from 'ant-design-vue'

export default {
  name: 'ProjectNodeRecordModal',
  props: {
    visible: { type: Boolean, default: false },
    mode: { type: String, default: 'CREATE' },
    project: { type: Object, default: () => ({}) },
    node: { type: Object, default: () => ({}) },
    currentUser: { type: Object, default: () => ({}) },
    documents: { type: Array, default: () => [] },
    documentTypeName: { type: String, default: '已完成单据' },
    documentLoading: { type: Boolean, default: false },
    documentsQueried: { type: Boolean, default: false },
    submitting: { type: Boolean, default: false }
  },
  data () {
    return {
      simpleImage: Empty.PRESENTED_IMAGE_SIMPLE,
      form: { documentId: '', businessCompletedAt: '', remark: '' },
      fileLists: {}
    }
  },
  computed: {
    modalTitle () {
      if (this.mode === 'DETAIL') return '节点详情'
      if (this.node.id === 'node-opening') return '上传中标通知书'
      return this.node.type === 'DOCUMENT' ? '选择已完成单据' : '新增办理结果'
    },
    actualHandler () {
      if (this.mode === 'DETAIL') return this.node.actualHandler || '—'
      return this.currentUser.name || '当前登录用户'
    },
    attachmentRequirements () {
      if (this.node.requiredAttachments && this.node.requiredAttachments.length) return this.node.requiredAttachments
      return [{ id: `${this.node.id || 'node'}-attachment`, name: '办理凭证', required: true }]
    },
    selectedDocument () {
      return this.documents.find(item => item.id === this.form.documentId) || null
    }
  },
  watch: {
    visible (value) {
      if (value) this.resetForm()
    }
  },
  methods: {
    resetForm () {
      this.form = { documentId: '', businessCompletedAt: '', remark: '' }
      this.fileLists = {}
    },
    beforeUpload (requirementId, file) {
      this.$set(this.fileLists, requirementId, [file])
      return false
    },
    removeFile (requirementId) {
      this.$set(this.fileLists, requirementId, [])
    },
    handleOk () {
      if (this.mode === 'DETAIL') return this.$emit('cancel')
      if (this.node.type === 'UPLOAD') {
        const missing = this.attachmentRequirements.find(item => item.required !== false && !(this.fileLists[item.id] || []).length)
        if (missing) return this.$message.warning(`请上传${missing.name}`)
        if (!this.form.businessCompletedAt) return this.$message.warning('请选择业务完成时间')
      }
      let relatedDocument = null
      if (this.node.type === 'DOCUMENT') {
        relatedDocument = this.documents.find(item => item.id === this.form.documentId)
        if (!relatedDocument) return this.$message.warning('请选择已完成单据')
      }
      const attachments = this.attachmentRequirements.reduce((result, requirement) => {
        const file = (this.fileLists[requirement.id] || [])[0]
        if (file) result.push({ uid: file.uid, name: file.name, requirementName: requirement.name })
        return result
      }, [])
      this.$emit('submit', {
        actualHandler: this.currentUser.name,
        attachments,
        relatedDocument,
        businessCompletedAt: this.node.type === 'DOCUMENT' ? relatedDocument.completedAt : this.form.businessCompletedAt,
        remark: this.form.remark
      })
    }
  }
}
</script>
