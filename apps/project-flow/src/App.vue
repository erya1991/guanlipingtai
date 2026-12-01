<template>
  <a-layout class="app-shell">
    <a-layout-header class="top-header">
      <div class="notice-bar"><a-icon type="sound" /> 本平台为非涉密平台，严禁在本平台处理、上传国家机关文件资料！</div>
      <div class="brand-row">
        <div class="brand">
          <div class="brand-mark">中建</div>
          <div>
            <div class="brand-name">中建八局第三建设有限公司</div>
            <div class="brand-subtitle">项目流程管控平台</div>
          </div>
        </div>
        <div class="header-actions">
          <div class="header-chip"><a-icon type="notification" /> <span>项目流程管控</span></div>
          <a-input-search v-model="globalSearch" placeholder="搜索菜单" class="header-search" />
          <a-icon type="mail" /><a-icon type="bell" /><a-icon type="setting" /><a-icon type="logout" />
        </div>
      </div>
    </a-layout-header>

    <a-layout>
      <a-layout-sider width="250" class="side-panel">
        <div class="profile">
          <a-avatar :size="54" icon="user" class="profile-avatar" />
          <div><div class="profile-name">{{ currentUser.name }}</div><a-tag color="blue">研发中心</a-tag></div>
        </div>
        <div class="todo-box">
          <div class="todo-row"><span><a-icon type="clock-circle" /> 公司待办</span><b>6</b><small>项</small></div>
          <div class="todo-row"><span><a-icon type="bell" /> 八局待办</span><b>6</b><small>项</small></div>
          <a-button type="primary" shape="round" block class="publish-btn"><a-icon type="send" /> 发布</a-button>
        </div>
        <div class="side-title">工作台 <a-icon type="menu" /></div>
        <a-menu mode="inline" :selected-keys="[activeMenu]" class="side-menu" @click="onMenuClick">
          <a-menu-item key="workspace"><span class="menu-icon blue"><a-icon type="project" /></span>项目工作台</a-menu-item>
          <a-menu-item key="triangle"><span class="menu-icon orange"><a-icon type="solution" /></span>重点项目投标申请</a-menu-item>
          <a-menu-item key="config"><span class="menu-icon teal"><a-icon type="setting" /></span>流程节点配置</a-menu-item>
        </a-menu>
        <div class="side-tip"><a-icon type="safety-certificate" /> 当前为演示数据环境</div>
      </a-layout-sider>

      <a-layout-content class="main-content">
        <div class="breadcrumb"><span>首页</span><a-icon type="right" /><b>{{ pageTitle }}</b></div>

        <section v-if="activeMenu === 'workspace'" class="page-card">
          <div class="page-heading">
            <div><h1>项目工作台</h1><p>按业务线查看项目关键流程完成情况，展开后查看全部分支节点</p></div>
            <a-button type="primary" :loading="workspaceLoading" @click="loadWorkspace"><a-icon type="reload" /> 刷新数据</a-button>
          </div>

          <div class="metric-row">
            <div v-for="item in metrics" :key="item.label" class="metric-card" :class="{ clickable: item.label === '本人待处理节点' }" @click="item.label === '本人待处理节点' && toggleMyTodoPanel()">
              <div class="metric-icon" :class="item.color"><a-icon :type="item.icon" /></div>
              <div><div class="metric-label">{{ item.label }}</div><div class="metric-value">{{ item.value }}</div></div>
            </div>
          </div>

          <my-node-todo-panel
            v-if="showMyTodoPanel"
            :todos="myTodoNodes"
            :loading="myTodoLoading"
            @handle="handleTodo"
          />

          <div class="toolbar">
            <a-input v-model="filters.keyword" allow-clear placeholder="搜索项目名称或编码" class="keyword-input"><a-icon slot="prefix" type="search" /></a-input>
            <a-select v-model="filters.unit" allow-clear placeholder="所属单位" class="toolbar-select"><a-select-option value="南京分公司">南京分公司</a-select-option><a-select-option value="苏州分公司">苏州分公司</a-select-option></a-select>
            <a-select v-model="filters.status" allow-clear placeholder="流程状态" class="toolbar-select"><a-select-option value="IN_PROGRESS">进行中</a-select-option><a-select-option value="COMPLETED">已完成</a-select-option></a-select>
            <a-button @click="resetFilters">重置</a-button>
          </div>

          <a-spin :spinning="workspaceLoading">
            <div class="workbench-list">
              <div v-for="project in filteredProjects" :key="project.id" :data-project-id="project.id" class="workbench-project">
                <div class="project-head">
                  <div class="project-main">
                    <a-button type="link" class="expand-button" @click="toggleProject(project)"><a-icon :type="project.expanded ? 'down-square' : 'right-square'" /></a-button>
                    <a-icon type="folder-open" class="folder-icon" />
                    <div>
                      <div class="project-title">{{ project.name }} <a-tag :color="project.status === 'IN_PROGRESS' ? 'blue' : 'green'">{{ project.statusLabel }}</a-tag><a-tag v-if="project.todoNodeCount" color="blue" class="project-todo-badge" @click.stop="focusProjectTodos(project)">待我处理 {{ project.todoNodeCount }} 项</a-tag></div>
                      <div class="project-meta">{{ project.code }}<span v-if="project.flowVersionNo"> · 流程版本：{{ project.flowVersionNo }}</span></div>
                    </div>
                  </div>
                  <div class="project-head-unit"><a-tag color="blue">{{ project.unit }}</a-tag></div>
                  <div class="project-progress"><span>整体完成度</span><a-progress :percent="project.progress" size="small" :show-info="false" /><b>{{ project.progress }}%</b></div>
                  <a-button type="link" @click="toggleProject(project)">{{ project.expanded ? '收起全部' : '展开全部' }}</a-button>
                </div>

                <div class="summary-flow">
                  <template v-for="(node, index) in project.mainNodes">
                    <div :key="node.id" class="summary-start" :class="nodeStatusClass(node.status)">
                      <div class="summary-node-title">{{ node.isInitial ? '铁三角参与重点项目投标' : '开标申请' }}</div>
                      <a-tag :class="['node-status-tag', nodeStatusClass(node.status)]">{{ node.statusLabel }}</a-tag>
                      <a v-if="node.isInitial" class="summary-node-action" @click.stop="openTriangleApproval(project)">{{ node.status === 'IN_PROGRESS' ? '查看审批' : '查看详情' }}</a>
                      <a v-else-if="node.status === 'IN_PROGRESS' && node.canOperate" class="summary-node-action" @click.stop="nodeAction(project, node)">{{ nodeActionLabel(node) }}</a>
                      <a v-else-if="node.status === 'COMPLETED'" class="summary-node-action" @click.stop="openNodeRecord(project, node)">查看详情</a>
                    </div>
                    <a-icon v-if="index < project.mainNodes.length - 1" :key="`${node.id}-arrow`" type="arrow-right" class="summary-arrow" />
                  </template>
                  <a-icon type="arrow-right" class="summary-arrow" />
                  <div v-for="lane in project.lanes" :key="lane.name" class="summary-lane">
                    <span class="summary-dot" :class="laneSummary(lane).className"></span>
                    <b :class="['summary-lane-name', laneSummary(lane).className]">{{ lane.name }}</b><small>{{ laneSummary(lane).text }}</small>
                  </div>
                </div>

                <div v-if="project.expanded" class="expanded-flow actual-branch-board">
                  <div class="flow-legend"><span><i class="legend-dot done"></i>已完成</span><span><i class="legend-dot active"></i>进行中</span><span><i class="legend-dot pending"></i>未开始</span></div>
                  <div class="branch-board-caption"><span></span>开标申请完成后，各业务分支同步推进</div>
                  <div class="actual-branches">
                    <div v-for="lane in project.lanes" :key="lane.name" class="actual-branch-row">
                      <div class="actual-branch-label" :style="{ borderColor: lane.color }">{{ lane.name }}</div>
                      <div class="actual-branch-route">
                        <template v-for="(node, index) in lane.nodes">
                          <div :key="node.id" class="actual-flow-node" :class="[nodeStatusClass(node.status), { actionable: node.status === 'IN_PROGRESS' && node.canOperate }]" @click="nodeAction(project, node)">
                            <div class="actual-node-head">
                              <span>{{ node.name }}</span>
                              <a-tag v-if="node.status === 'IN_PROGRESS' && node.canOperate" color="blue" class="todo-node-tag">待我处理</a-tag>
                              <a-tag :class="['node-status-tag', nodeStatusClass(node.status)]">{{ node.statusLabel }}</a-tag>
                            </div>
                            <div class="actual-node-body">{{ node.description || typeLabel(node.type) }}</div>
                            <div class="actual-node-foot">
                              <span><a-icon type="user" /> {{ node.handler }}</span>
                              <a v-if="node.status === 'COMPLETED' || (node.status === 'IN_PROGRESS' && node.canOperate)" @click.stop="nodeAction(project, node)">{{ nodeActionLabel(node) }}</a>
                            </div>
                          </div>
                          <a-icon v-if="index < lane.nodes.length - 1" :key="`${node.id}-arrow`" type="arrow-right" class="actual-branch-arrow" />
                        </template>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </a-spin>
          <a-empty v-if="!workspaceLoading && !filteredProjects.length" description="暂无匹配项目" />
        </section>

        <iron-triangle-application
          v-else-if="activeMenu === 'triangle'"
          :focused-code="focusedMarketingProjectCode"
          @workspace-changed="loadWorkspace"
          @clear-focus="focusedMarketingProjectCode = ''"
        />

        <section v-else class="page-card config-page">
          <div class="page-heading">
            <div><h1>流程节点配置</h1><p>维护节点关系、完成方式、操作权限和消息通知</p></div>
            <div class="config-actions">
              <a-button @click="showFlowPreview = !showFlowPreview"><a-icon :type="showFlowPreview ? 'up' : 'eye'" /> {{ showFlowPreview ? '收起流程预览' : '查看流程预览' }}</a-button>
              <a-button v-if="versionEditable" type="primary" @click="openNodeEditor()"><a-icon type="plus" /> 新增节点</a-button>
            </div>
          </div>
          <div class="flow-version-toolbar">
            <div class="flow-version-toolbar__main">
              <span class="flow-version-toolbar__label">流程版本</span>
              <a-select v-if="currentVersion" :value="currentVersion.id" style="width:220px" @change="selectFlowVersion">
                <a-select-option v-for="version in flowVersions" :key="version.id" :value="version.id">
                  {{ version.versionNo }} - {{ flowVersionStatusLabel(version.status) }}
                </a-select-option>
              </a-select>
              <a-tag v-if="currentVersion" :color="flowVersionStatusColor(currentVersion.status)">{{ flowVersionStatusLabel(currentVersion.status) }}</a-tag>
              <span v-if="currentVersion && currentVersion.changeDescription" class="flow-version-toolbar__desc">变更说明：{{ currentVersion.changeDescription }}</span>
            </div>
            <div class="flow-version-toolbar__actions">
              <a-button @click="versionRecordsVisible = true">版本记录</a-button>
              <a-button @click="openVersionDraftModal">新建版本</a-button>
              <a-button v-if="versionEditable" type="primary" :loading="versionPublishing" @click="publishCurrentVersion">发布并启用</a-button>
              <a-button v-if="versionEditable && !currentVersion.referencedProjectCount" type="link" @click="deleteCurrentDraft">删除草稿</a-button>
            </div>
          </div>
          <a-alert
            v-if="currentVersion && !versionEditable"
            message="当前版本为只读版本"
            description="已启用或已停用版本仅支持查看。请新建草稿版本后，再维护节点配置。"
            type="warning"
            show-icon
            class="config-alert"
          />
          <a-alert
            v-if="!hasEnabledInitial"
            message="当前流程尚未设置启用的初始节点"
            description="流程配置可以继续维护和预览，但新项目暂时无法生成流程。"
            type="error"
            show-icon
            class="config-alert"
          />
          <a-alert message="流程配置说明" description="流程关系使用节点标识保存；初始节点审批通过后自动完成，普通节点通过上传凭证或选择已完成单据完成。" type="info" show-icon class="config-alert" />

          <div class="config-table">
            <a-table :columns="nodeColumns" :data-source="nodeConfigs" row-key="id" :pagination="{ pageSize: 8 }" :scroll="{ x: 2200 }" bordered size="middle">
              <template slot="initial" slot-scope="isInitial"><a-tag :class="isInitial ? 'initial-node-yes' : 'initial-node-no'" :color="isInitial ? 'blue' : 'default'">{{ isInitial ? '是' : '否' }}</a-tag></template>
              <template slot="type" slot-scope="type, record">{{ record.isInitial ? '—' : typeLabel(type) }}</template>
              <template slot="predecessors" slot-scope="ids">{{ predecessorNames(ids) }}</template>
              <template slot="completion" slot-scope="mode">{{ completionModeLabel(mode) }}</template>
              <template slot="documentType" slot-scope="code">{{ documentTypeLabel(code) }}</template>
              <template slot="operator" slot-scope="record">
                <span v-if="record.isInitial">系统审批</span>
                <span v-else class="participant-tags"><a-tag v-for="target in record.operators" :key="target" color="blue">{{ target }}</a-tag></span>
              </template>
              <template slot="notice" slot-scope="record"><span class="participant-tags"><a-tag v-for="target in record.noticeTargets" :key="target" color="green">{{ target }}</a-tag></span></template>
              <template slot="messageTemplate" slot-scope="id">{{ messageTemplateLabel(id) }}</template>
              <template slot="status" slot-scope="enabled"><a-tag :class="{ 'node-status-disabled': !enabled }" :color="enabled ? 'green' : 'default'">{{ enabled ? '启用' : '停用' }}</a-tag></template>
              <template slot="actions" slot-scope="record">
                <a-button type="link" size="small" @click="openNodeEditor(record)">{{ versionEditable ? '编辑' : '查看' }}</a-button>
                <a-button v-if="versionEditable" type="link" size="small" @click="toggleNode(record)">{{ record.enabled ? '停用' : '启用' }}</a-button>
                <a-button v-if="versionEditable && !record.enabled" type="link" size="small" danger @click="deleteNode(record)">删除</a-button>
              </template>
            </a-table>
          </div>
          <process-flow-preview v-if="showFlowPreview" :nodes="nodeConfigs" :lanes="lanes" :document-types="documentTypes" :version-label="currentVersion ? currentVersion.versionNo : ''" />
        </section>
      </a-layout-content>
    </a-layout>

    <project-node-record-modal
      :visible="nodeRecordVisible"
      :mode="nodeRecordMode"
      :project="selectedProject"
      :node="selectedNode || {}"
      :current-user="currentUser"
      :documents="availableDocuments"
      :document-type-name="selectedNode ? documentTypeLabel(selectedNode.completedDocumentType) : ''"
      :document-loading="documentQueryLoading"
      :documents-queried="documentQueryDone"
      :submitting="nodeRecordSubmitting"
      @query-documents="queryProjectDocuments"
      @submit="submitNodeRecord"
      @cancel="nodeRecordVisible = false"
    />

    <a-modal :title="nodeEditorTitle" :visible="nodeEditorVisible" width="760px" :footer="versionEditable ? undefined : null" ok-text="保存" cancel-text="关闭" @ok="saveNode" @cancel="nodeEditorVisible = false">
      <a-form-model ref="nodeForm" :model="editingNode" :rules="nodeRules" layout="vertical" class="modal-form">
        <a-row :gutter="18">
          <a-col :span="24"><a-form-model-item label="节点名称" prop="name"><a-input v-model="editingNode.name" :disabled="!versionEditable" /></a-form-model-item></a-col>
          <a-col :span="12" class="node-editor-left-field"><a-form-model-item label="所属业务线" prop="lane"><a-select v-model="editingNode.lane" :disabled="!versionEditable" style="width:100%"><a-select-option v-for="lane in lanes" :key="lane.name" :value="lane.name">{{ lane.name }}</a-select-option></a-select></a-form-model-item></a-col>
          <a-col :span="12"><a-form-model-item label="是否初始节点"><a-switch v-model="editingNode.isInitial" :disabled="!versionEditable" @change="onInitialChange" /></a-form-model-item></a-col>
          <a-col v-if="!editingNode.isInitial" :span="12"><a-form-model-item label="节点类型"><a-select v-model="editingNode.type" :disabled="!versionEditable" style="width:100%" @change="onNodeTypeChange"><a-select-option value="UPLOAD">上传凭证</a-select-option><a-select-option value="DOCUMENT">选择已完成单据</a-select-option></a-select></a-form-model-item></a-col>
          <a-col :span="24"><a-form-model-item label="完成判定方式"><a-input :value="completionModeLabel(editingNode.completionMode)" disabled /></a-form-model-item></a-col>
          <a-col v-if="!editingNode.isInitial" :span="24"><a-form-model-item label="前置节点"><a-select v-model="editingNode.predecessorIds" :disabled="!versionEditable" mode="multiple" style="width:100%" placeholder="全部前置节点完成后激活"><a-select-option v-for="node in predecessorOptions" :key="node.id" :value="node.id">{{ node.name }}</a-select-option></a-select></a-form-model-item></a-col>
          <a-col v-if="!editingNode.isInitial" :span="24"><a-form-model-item label="允许操作的角色或人员"><a-select v-model="editingNode.operators" :disabled="!versionEditable" mode="multiple" style="width:100%"><a-select-option v-for="target in participantOptions" :key="target" :value="target">{{ target }}</a-select-option></a-select></a-form-model-item></a-col>
          <a-col v-if="!editingNode.isInitial && editingNode.type === 'UPLOAD'" :span="24"><a-form-model-item label="所需附件名称" required><a-textarea v-model="editingNode.requiredAttachmentNamesText" :disabled="!versionEditable" :rows="2" placeholder="请输入附件名称，多个名称用逗号、顿号或换行分隔" /></a-form-model-item></a-col>
          <a-col v-if="!editingNode.isInitial && editingNode.type === 'DOCUMENT'" :span="24"><a-form-model-item label="对应已完成单据" required><a-select v-model="editingNode.completedDocumentType" :disabled="!versionEditable" style="width:100%"><a-select-option v-for="type in documentTypes" :key="type.code" :value="type.code">{{ type.name }}</a-select-option></a-select></a-form-model-item></a-col>
          <a-col :span="24"><a-form-model-item label="节点完成通知角色或人员"><a-select v-model="editingNode.noticeTargets" :disabled="!versionEditable" mode="multiple" style="width:100%"><a-select-option v-for="target in participantOptions" :key="target" :value="target">{{ target }}</a-select-option></a-select></a-form-model-item></a-col>
          <a-col :span="24"><a-form-model-item label="节点完成消息模板"><a-select v-model="editingNode.messageTemplateId" :disabled="!versionEditable" allow-clear style="width:100%"><a-select-option v-for="template in messageTemplates" :key="template.id" :value="template.id">{{ template.name }}</a-select-option></a-select></a-form-model-item></a-col>
          <a-col :span="24"><a-form-model-item label="节点说明"><a-textarea v-model="editingNode.description" :disabled="!versionEditable" :rows="3" /></a-form-model-item></a-col>
          <a-col :span="24"><a-checkbox v-model="editingNode.enabled" :disabled="!versionEditable">启用该节点</a-checkbox></a-col>
        </a-row>
      </a-form-model>
    </a-modal>

    <a-modal title="流程版本记录" :visible="versionRecordsVisible" width="1000px" :footer="null" @cancel="versionRecordsVisible = false">
      <a-table :columns="versionColumns" :data-source="flowVersions" row-key="id" size="small" bordered :pagination="false">
        <template slot="status" slot-scope="status"><a-tag :color="flowVersionStatusColor(status)">{{ flowVersionStatusLabel(status) }}</a-tag></template>
        <template slot="base" slot-scope="baseVersionId">{{ versionNo(baseVersionId) }}</template>
        <template slot="actions" slot-scope="record">
          <a-button type="link" size="small" @click="selectFlowVersion(record.id)">查看</a-button>
          <a-button v-if="record.status !== 'ABANDONED'" type="link" size="small" @click="openVersionDraftModal(record.id)">基于此版本新建</a-button>
        </template>
      </a-table>
    </a-modal>

    <a-modal title="新建流程版本" :visible="versionDraftVisible" width="620px" ok-text="创建草稿" cancel-text="取消" :confirm-loading="versionDraftSaving" @ok="createVersionDraft" @cancel="versionDraftVisible = false">
      <a-form-model ref="versionDraftForm" :model="versionDraftForm" :rules="versionDraftRules" layout="vertical" class="modal-form">
        <a-form-model-item label="基准版本" prop="baseVersionId">
          <a-select v-model="versionDraftForm.baseVersionId" style="width:100%">
            <a-select-option v-for="version in versionSourceOptions" :key="version.id" :value="version.id">{{ version.versionNo }} - {{ flowVersionStatusLabel(version.status) }}</a-select-option>
          </a-select>
        </a-form-model-item>
        <a-form-model-item label="新版本号"><a-input :value="versionDraftForm.versionNo" disabled /></a-form-model-item>
        <a-form-model-item label="变更说明" prop="changeDescription"><a-textarea v-model="versionDraftForm.changeDescription" :rows="4" placeholder="请说明本次版本调整内容" /></a-form-model-item>
      </a-form-model>
    </a-modal>
  </a-layout>
</template>

<script>
import IronTriangleApplication from './components/IronTriangleApplication.vue'
import MyNodeTodoPanel from './components/MyNodeTodoPanel.vue'
import ProcessFlowPreview from './components/ProcessFlowPreview.vue'
import ProjectNodeRecordModal from './components/ProjectNodeRecordModal.vue'
import { currentUser } from './mock/flowMockData'
import { completeProjectNode, listMyTodoNodes, listWorkspaceProjects } from './services/projectFlowService'
import {
  createFlowVersionDraft,
  deleteFlowVersion,
  deleteProcessNode,
  getNextFlowVersionNo,
  getProcessConfig,
  listCompletedDocuments,
  listFlowVersions,
  publishFlowVersion,
  saveProcessNode,
  toggleProcessNode
} from './services/processConfigService'

const newNode = () => ({
  id: '',
  name: '',
  lane: '合同业务线',
  isInitial: false,
  type: 'UPLOAD',
  predecessorIds: [],
  operators: ['项目负责人'],
  requiredAttachments: [{ id: 'attachment-1', name: '办理凭证', required: true }],
  requiredAttachmentNames: ['办理凭证'],
  requiredAttachmentNamesText: '办理凭证',
  completedDocumentType: null,
  completionMode: 'EVIDENCE_SAVED',
  noticeTargets: ['流程管理员'],
  messageTemplateId: 'tpl-default',
  description: '',
  enabled: true,
  order: 1
})

export default {
  name: 'App',
  components: { IronTriangleApplication, MyNodeTodoPanel, ProcessFlowPreview, ProjectNodeRecordModal },
  data () {
    return {
      currentUser,
      activeMenu: 'workspace',
      globalSearch: '',
      workspaceLoading: false,
      myTodoLoading: false,
      nodeRecordVisible: false,
      nodeRecordMode: 'CREATE',
      nodeRecordSubmitting: false,
      documentQueryLoading: false,
      documentQueryDone: false,
      nodeEditorVisible: false,
      nodeEditorReadOnly: false,
      showFlowPreview: false,
      showMyTodoPanel: false,
      currentVersion: null,
      flowVersions: [],
      versionRecordsVisible: false,
      versionDraftVisible: false,
      versionDraftSaving: false,
      versionPublishing: false,
      versionDraftForm: { baseVersionId: '', versionNo: '', changeDescription: '' },
      focusedMarketingProjectCode: '',
      selectedProject: {},
      selectedNode: null,
      myTodoNodes: [],
      availableDocuments: [],
      projects: [],
      nodeConfigs: [],
      lanes: [],
      participantOptions: [],
      documentTypes: [],
      messageTemplates: [],
      editingNode: newNode(),
      filters: { keyword: '', unit: undefined, status: undefined },
      nodeRules: { name: [{ required: true, message: '请输入节点名称' }], lane: [{ required: true, message: '请选择业务线' }] },
      versionDraftRules: {
        baseVersionId: [{ required: true, message: '请选择基准版本' }],
        changeDescription: [{ required: true, message: '请输入版本变更说明' }]
      },
      nodeColumns: [
        { title: '节点名称', dataIndex: 'name', width: 210, fixed: 'left' },
        { title: '所属业务线', dataIndex: 'lane', width: 145 },
        { title: '初始节点', dataIndex: 'isInitial', scopedSlots: { customRender: 'initial' }, width: 90 },
        { title: '节点类型', dataIndex: 'type', scopedSlots: { customRender: 'type' }, width: 130 },
        { title: '前置节点', dataIndex: 'predecessorIds', scopedSlots: { customRender: 'predecessors' }, width: 220 },
        { title: '完成判定方式', dataIndex: 'completionMode', scopedSlots: { customRender: 'completion' }, width: 190 },
        { title: '对应已完成单据', dataIndex: 'completedDocumentType', scopedSlots: { customRender: 'documentType' }, width: 190 },
        { title: '可操作范围', key: 'operator', scopedSlots: { customRender: 'operator' }, width: 210 },
        { title: '完成通知', key: 'notice', scopedSlots: { customRender: 'notice' }, width: 210 },
        { title: '消息模板', dataIndex: 'messageTemplateId', scopedSlots: { customRender: 'messageTemplate' }, width: 170 },
        { title: '状态', dataIndex: 'enabled', scopedSlots: { customRender: 'status' }, width: 80 },
        { title: '操作', key: 'actions', scopedSlots: { customRender: 'actions' }, width: 130, fixed: 'right' }
      ],
      versionColumns: [
        { title: '版本号', dataIndex: 'versionNo', width: 90 },
        { title: '状态', dataIndex: 'status', scopedSlots: { customRender: 'status' }, width: 100 },
        { title: '基准版本', dataIndex: 'baseVersionId', scopedSlots: { customRender: 'base' }, width: 100 },
        { title: '变更说明', dataIndex: 'changeDescription', ellipsis: true, width: 240 },
        { title: '创建人', dataIndex: 'createdBy', width: 100 },
        { title: '创建时间', dataIndex: 'createdAt', width: 150 },
        { title: '发布人', dataIndex: 'publisher', width: 100 },
        { title: '操作', key: 'actions', scopedSlots: { customRender: 'actions' }, width: 170 }
      ]
    }
  },
  computed: {
    pageTitle () {
      return { workspace: '项目工作台', triangle: '重点项目投标申请', config: '流程节点配置' }[this.activeMenu]
    },
    filteredProjects () {
      const { keyword, unit, status } = this.filters
      return this.projects.filter(project => (!keyword || `${project.name}${project.code}`.includes(keyword)) && (!unit || project.unit === unit) && (!status || project.status === status))
    },
    metrics () {
      const running = this.projects.filter(item => item.status === 'IN_PROGRESS').length
      const completed = this.projects.filter(item => item.status === 'COMPLETED').length
      const pending = this.myTodoNodes.length
      return [
        { label: '项目总数', value: this.projects.length, icon: 'project', color: 'blue' },
        { label: '进行中项目', value: running, icon: 'sync', color: 'teal' },
        { label: '已完成项目', value: completed, icon: 'check-circle', color: 'green' },
        { label: '本人待处理节点', value: pending, icon: 'clock-circle', color: 'orange' }
      ]
    },
    nodeEditorTitle () {
      if (this.nodeEditorReadOnly) return '查看流程节点'
      return this.editingNode.id && this.nodeConfigs.some(item => item.id === this.editingNode.id) ? '编辑流程节点' : '新增流程节点'
    },
    versionEditable () {
      return Boolean(this.currentVersion && this.currentVersion.status === 'DRAFT')
    },
    versionSourceOptions () {
      return this.flowVersions.filter(version => ['ENABLED', 'RETIRED'].includes(version.status) || version.id === this.versionDraftForm.baseVersionId)
    },
    predecessorOptions () {
      return this.nodeConfigs.filter(node => node.id !== this.editingNode.id && node.enabled)
    },
    hasEnabledInitial () {
      return this.nodeConfigs.some(node => node.enabled && node.isInitial)
    }
  },
  async created () {
    await Promise.all([this.loadWorkspace(), this.loadProcessConfig()])
  },
  methods: {
    async loadWorkspace () {
      this.workspaceLoading = true
      this.myTodoLoading = true
      try {
        const oldExpanded = new Map(this.projects.map(item => [item.id, item.expanded]))
        const [projects, todos] = await Promise.all([listWorkspaceProjects(), listMyTodoNodes()])
        this.projects = projects.map(item => ({ ...item, expanded: oldExpanded.get(item.id) || false }))
        this.myTodoNodes = todos
      } finally {
        this.workspaceLoading = false
        this.myTodoLoading = false
      }
    },
    async loadProcessConfig (versionId) {
      const [config, versions] = await Promise.all([getProcessConfig(versionId), listFlowVersions()])
      this.currentVersion = config.version
      this.flowVersions = versions
      this.nodeConfigs = config.nodes
      this.lanes = config.lanes
      this.participantOptions = config.participants
      this.documentTypes = config.documentTypes
      this.messageTemplates = config.messageTemplates
      if (this.nodeEditorVisible) this.nodeEditorVisible = false
    },
    async selectFlowVersion (versionId) {
      await this.loadProcessConfig(versionId)
      this.versionRecordsVisible = false
      this.$message.info(`已切换至流程版本 ${this.currentVersion ? this.currentVersion.versionNo : ''}`)
    },
    flowVersionStatusLabel (status) {
      return { DRAFT: '草稿', ENABLED: '已启用', RETIRED: '已停用', ABANDONED: '已废弃' }[status] || status
    },
    flowVersionStatusColor (status) {
      return { DRAFT: 'blue', ENABLED: 'green', RETIRED: 'default', ABANDONED: 'red' }[status] || 'default'
    },
    versionNo (versionId) {
      const version = this.flowVersions.find(item => item.id === versionId)
      return version ? version.versionNo : '—'
    },
    openVersionDraftModal (baseVersionId) {
      const open = () => {
        const defaultBase = baseVersionId || (this.currentVersion && this.currentVersion.status !== 'DRAFT' ? this.currentVersion.id : (this.flowVersions.find(version => version.status === 'ENABLED') || {}).id)
        this.versionDraftForm = {
          baseVersionId: defaultBase || '',
          versionNo: getNextFlowVersionNo(),
          changeDescription: ''
        }
        this.versionDraftVisible = true
        this.$nextTick(() => this.$refs.versionDraftForm && this.$refs.versionDraftForm.clearValidate())
      }
      const selectedBase = this.flowVersions.find(version => version.id === baseVersionId)
      if ((this.currentVersion && this.currentVersion.status === 'DRAFT' && !baseVersionId) || (selectedBase && selectedBase.status === 'DRAFT')) {
        this.$confirm({
          title: '当前已有草稿版本',
          content: '继续新建版本将复制当前选择的草稿配置，是否继续？',
          okText: '继续新建',
          cancelText: '取消',
          onOk: open
        })
        return
      }
      open()
    },
    createVersionDraft () {
      this.$refs.versionDraftForm.validate(async valid => {
        if (!valid) return
        this.versionDraftSaving = true
        try {
          const version = await createFlowVersionDraft(this.versionDraftForm.baseVersionId, this.versionDraftForm.changeDescription)
          this.versionDraftVisible = false
          await this.loadProcessConfig(version.id)
          this.$message.success(`流程版本 ${version.versionNo} 草稿已创建`)
        } catch (error) {
          this.$message.error(error.message || '流程版本创建失败')
        } finally {
          this.versionDraftSaving = false
        }
      })
    },
    async publishCurrentVersion () {
      if (!this.currentVersion || !this.versionEditable) return
      this.versionPublishing = true
      try {
        await publishFlowVersion(this.currentVersion.id)
        await this.loadProcessConfig(this.currentVersion.id)
        this.$message.success(`流程版本 ${this.currentVersion.versionNo} 已发布并启用`)
      } catch (error) {
        this.$message.error(error.message || '流程版本发布失败')
      } finally {
        this.versionPublishing = false
      }
    },
    async deleteCurrentDraft () {
      if (!this.currentVersion || !this.versionEditable) return
      try {
        const confirmed = await new Promise(resolve => {
          this.$confirm({
            title: '确认删除当前草稿？',
            content: '删除后该草稿版本及其节点配置将无法恢复。',
            okText: '确认删除',
            cancelText: '取消',
            onOk: () => resolve(true),
            onCancel: () => resolve(false)
          })
        })
        if (!confirmed) return
        await deleteFlowVersion(this.currentVersion.id)
        await this.loadProcessConfig()
        this.$message.success('草稿版本已删除')
      } catch (error) {
        if (error && error.message) this.$message.error(error.message || '草稿版本删除失败')
      }
    },
    onMenuClick ({ key }) {
      this.activeMenu = key
      if (key !== 'triangle') this.focusedMarketingProjectCode = ''
    },
    resetFilters () {
      this.filters = { keyword: '', unit: undefined, status: undefined }
    },
    toggleProject (project) {
      project.expanded = !project.expanded
    },
    toggleMyTodoPanel () {
      this.showMyTodoPanel = !this.showMyTodoPanel
    },
    focusProjectTodos (project) {
      project.expanded = true
      this.$nextTick(() => {
        const target = this.$el.querySelector(`[data-project-id="${project.id}"]`)
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
    },
    handleTodo (todo) {
      const project = this.projects.find(item => item.id === todo.projectId || item.marketingProjectCode === todo.marketingProjectCode)
      if (!project) return this.$message.warning('项目数据已变化，请刷新后重试。')
      const node = project.mainNodes.concat(...project.lanes.map(lane => lane.nodes)).find(item => item.id === todo.nodeId)
      if (!node) return this.$message.warning('节点数据已变化，请刷新后重试。')
      this.openNodeRecord(project, node)
    },
    statusLabel (status) {
      return { NOT_STARTED: '未开始', IN_PROGRESS: '进行中', COMPLETED: '已完成' }[status] || status
    },
    nodeStatusClass (status) {
      return { NOT_STARTED: 'pending', IN_PROGRESS: 'active', COMPLETED: 'done' }[status] || 'pending'
    },
    typeLabel (type) {
      return { UPLOAD: '上传凭证', DOCUMENT: '选择已完成单据' }[type] || '—'
    },
    completionModeLabel (mode) {
      return { APPROVAL_PASSED: '重点项目投标申请审批通过', EVIDENCE_SAVED: '凭证提交成功', DOCUMENT_SAVED: '已完成单据确认成功' }[mode] || '—'
    },
    documentTypeLabel (code) {
      if (!code) return '—'
      const type = this.documentTypes.find(item => item.code === code)
      return type ? type.name : code
    },
    messageTemplateLabel (id) {
      const template = this.messageTemplates.find(item => item.id === id)
      return template ? template.name : '默认模板'
    },
    predecessorNames (ids) {
      if (!ids || !ids.length) return '无'
      return ids.map(id => {
        const node = this.nodeConfigs.find(item => item.id === id)
        return node ? node.name : id
      }).join('、')
    },
    laneSummary (lane) {
      const done = lane.nodes.filter(node => node.status === 'COMPLETED').length
      const active = lane.nodes.some(node => node.status === 'IN_PROGRESS')
      return { className: active ? 'active' : done === lane.nodes.length ? 'done' : 'pending', text: `${done}/${lane.nodes.length}` }
    },
    nodeActionLabel (node) {
      if (node.status === 'COMPLETED') return '查看详情'
      if (node.id === 'node-opening') return '上传中标通知书'
      return node.type === 'UPLOAD' ? '新增办理结果' : '选择已完成单据'
    },
    async nodeAction (project, node) {
      if (node.status === 'NOT_STARTED') return
      if (node.status === 'IN_PROGRESS' && !node.canOperate) return
      return this.openNodeRecord(project, node)
    },
    openTriangleApproval (project) {
      this.focusedMarketingProjectCode = project.marketingProjectCode
      this.activeMenu = 'triangle'
    },
    async openNodeRecord (project, node) {
      if (node.isInitial) return this.openTriangleApproval(project)
      if (node.status === 'NOT_STARTED') return
      if (node.status === 'IN_PROGRESS' && !node.canOperate) {
        this.$message.warning('当前节点状态或办理权限已变化，请刷新后重试。')
        await this.loadWorkspace()
        return
      }
      this.selectedProject = project
      this.selectedNode = node
      this.nodeRecordMode = node.status === 'COMPLETED' ? 'DETAIL' : 'CREATE'
      this.availableDocuments = []
      this.documentQueryDone = false
      this.nodeRecordVisible = true
    },
    async queryProjectDocuments () {
      if (!this.selectedNode || this.selectedNode.type !== 'DOCUMENT') return
      this.documentQueryLoading = true
      try {
        this.availableDocuments = await listCompletedDocuments(
          this.selectedNode.completedDocumentType,
          this.selectedProject.marketingProjectCode
        )
        this.documentQueryDone = true
      } finally {
        this.documentQueryLoading = false
      }
    },
    async submitNodeRecord (payload) {
      this.nodeRecordSubmitting = true
      try {
        await completeProjectNode(this.selectedProject.marketingProjectCode, this.selectedNode.id, payload)
        this.nodeRecordVisible = false
        this.$message.success(this.selectedNode.type === 'DOCUMENT' ? '已完成单据选择成功，节点已完成' : '办理结果提交成功，节点已完成')
        await this.loadWorkspace()
      } catch (error) {
        this.$message.error(error.message || '节点办理失败，请刷新后重试。')
        await this.loadWorkspace()
      } finally {
        this.nodeRecordSubmitting = false
      }
    },
    openNodeEditor (node) {
      this.nodeEditorReadOnly = !this.versionEditable
      this.editingNode = node ? JSON.parse(JSON.stringify(node)) : newNode()
      const attachmentNames = (this.editingNode.requiredAttachments || []).map(item => item.name)
      this.$set(this.editingNode, 'requiredAttachmentNames', attachmentNames)
      this.$set(this.editingNode, 'requiredAttachmentNamesText', attachmentNames.join('、'))
      this.nodeEditorVisible = true
      this.$nextTick(() => this.$refs.nodeForm && this.$refs.nodeForm.clearValidate())
    },
    onInitialChange (checked) {
      if (checked) {
        this.editingNode.type = null
        this.editingNode.predecessorIds = []
        this.editingNode.operators = []
        this.editingNode.requiredAttachments = []
        this.editingNode.requiredAttachmentNames = []
        this.editingNode.requiredAttachmentNamesText = ''
        this.editingNode.completedDocumentType = null
        this.editingNode.completionMode = 'APPROVAL_PASSED'
      } else {
        this.editingNode.type = 'UPLOAD'
        this.editingNode.requiredAttachmentNames = ['办理凭证']
        this.editingNode.requiredAttachmentNamesText = '办理凭证'
        this.editingNode.completionMode = 'EVIDENCE_SAVED'
      }
    },
    onNodeTypeChange (type) {
      this.editingNode.completionMode = type === 'DOCUMENT' ? 'DOCUMENT_SAVED' : 'EVIDENCE_SAVED'
      if (type === 'UPLOAD') {
        this.editingNode.completedDocumentType = null
        if (!this.editingNode.requiredAttachmentNamesText) this.editingNode.requiredAttachmentNamesText = '办理凭证'
      } else {
        this.editingNode.requiredAttachmentNamesText = ''
        this.editingNode.requiredAttachmentNames = []
        this.editingNode.requiredAttachments = []
      }
    },
    hasCycle (candidate) {
      const nodes = this.nodeConfigs.filter(item => item.id !== candidate.id).concat(candidate)
      const dependencies = new Map(nodes.map(item => [item.id, item.predecessorIds || []]))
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
      return nodes.some(node => visit(node.id))
    },
    saveNode () {
      if (!this.versionEditable) return this.$message.warning('当前版本为只读状态，请先新建草稿版本')
      this.$refs.nodeForm.validate(async valid => {
        if (!valid) return
        const node = JSON.parse(JSON.stringify(this.editingNode))
        if (!node.id) node.id = `node-${Date.now()}`
        const existingInitial = this.nodeConfigs.find(item => item.id !== node.id && item.isInitial && item.enabled)
        if (!node.isInitial && (!node.operators || !node.operators.length)) return this.$message.warning('普通节点至少选择一个可操作角色或人员')
        if (!node.isInitial && (!node.predecessorIds || !node.predecessorIds.length)) return this.$message.warning('普通节点至少选择一个前置节点')
        if (!node.isInitial && !node.type) return this.$message.warning('请选择节点类型')
        const requiredAttachmentNames = String(node.requiredAttachmentNamesText || '')
          .split(/[，,、\n]/)
          .map(name => name.trim())
          .filter(Boolean)
        if (!node.isInitial && node.type === 'UPLOAD' && !requiredAttachmentNames.length) return this.$message.warning('请至少录入一个所需附件名称')
        if (!node.isInitial && node.type === 'DOCUMENT' && !node.completedDocumentType) return this.$message.warning('请选择对应已完成单据')
        node.requiredAttachments = node.isInitial || node.type === 'DOCUMENT'
          ? []
          : requiredAttachmentNames.map((name, index) => ({ id: `${node.id}-attachment-${index + 1}`, name, required: true }))
        delete node.requiredAttachmentNamesText
        delete node.requiredAttachmentNames
        if (this.hasCycle(node)) return this.$message.error('当前前置节点配置形成循环依赖，请调整后保存')
        if (existingInitial) {
          const confirmed = await new Promise(resolve => {
            this.$confirm({
              title: '确认更换初始节点？',
              content: `当前初始节点为“${existingInitial.name}”。继续保存后，原初始节点将取消初始标识并停用，需重新配置后才能启用。`,
              okText: '确认更换',
              cancelText: '取消',
              onOk: () => resolve(true),
              onCancel: () => resolve(false)
            })
          })
          if (!confirmed) return
        }
        await saveProcessNode(node, { versionId: this.currentVersion.id, demoteExistingInitial: Boolean(existingInitial) })
        this.nodeEditorVisible = false
        this.$message.success('节点配置已保存')
        await this.loadProcessConfig(this.currentVersion.id)
        if (!this.hasEnabledInitial) this.$message.warning('当前流程没有启用的初始节点，新项目暂时无法生成流程')
      })
    },
    async toggleNode (node) {
      if (!this.versionEditable) return this.$message.warning('当前版本为只读状态，请先新建草稿版本')
      if (node.isInitial && node.enabled) return this.$message.warning('初始节点不能直接停用，请先调整流程入口')
      await toggleProcessNode(node.id, this.currentVersion.id)
      this.$message.success(`节点已${node.enabled ? '停用' : '启用'}`)
      await this.loadProcessConfig(this.currentVersion.id)
    },
    async deleteNode (node) {
      if (!this.versionEditable || node.enabled) return
      try {
        const confirmed = await new Promise(resolve => {
          this.$confirm({
            title: `确认删除节点“${node.name}”？`,
            content: '删除后该节点配置将无法恢复，请确认该节点未被其他节点引用。',
            okText: '确认删除',
            cancelText: '取消',
            onOk: () => resolve(true),
            onCancel: () => resolve(false)
          })
        })
        if (!confirmed) return
        await deleteProcessNode(node.id, this.currentVersion.id)
        this.$message.success('流程节点已删除')
        await this.loadProcessConfig(this.currentVersion.id)
      } catch (error) {
        if (error && error.message) this.$message.error(error.message || '流程节点删除失败')
      }
    }
  }
}
</script>
