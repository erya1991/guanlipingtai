<template>
  <a-card class="my-node-todo-panel" :bordered="false">
    <div class="my-node-todo-header">
      <div>
        <div class="my-node-todo-title"><a-icon type="clock-circle" /> 我的节点待办 <a-badge :count="todos.length" :overflow-count="99" /></div>
        <div class="my-node-todo-subtitle">仅展示当前用户可以办理的进行中普通节点</div>
      </div>
    </div>

    <a-spin :spinning="loading">
      <a-empty v-if="!loading && !todos.length" description="暂无待处理节点">
        <span class="my-node-todo-empty-help">当前没有需要您上传附件或选择已完成单据的流程节点。</span>
      </a-empty>

      <div v-else class="my-node-todo-list">
        <div v-for="todo in todos" :key="`${todo.projectId}-${todo.nodeId}`" class="my-node-todo-item">
          <div class="my-node-todo-content">
            <div class="my-node-todo-project"><span class="my-node-todo-project-name">{{ todo.projectName }}</span><span class="my-node-todo-node-name" :title="todo.nodeName">{{ todo.nodeName }}</span></div>
            <div class="my-node-todo-meta">{{ todo.marketingProjectCode }}</div>
            <div class="my-node-todo-details">
              <a-tag :color="todo.nodeType === 'UPLOAD' ? 'blue' : 'purple'">{{ todo.nodeTypeLabel }}</a-tag>
              <span><a-icon type="clock-circle" /> 开始时间：{{ todo.startedAt || '待生成' }}</span>
              <span><a-icon type="file-text" /> 办理要求：{{ todo.materialSummary }}</span>
            </div>
          </div>
          <a-button type="primary" size="small" @click="$emit('handle', todo)">去办理</a-button>
        </div>
      </div>
    </a-spin>
  </a-card>
</template>

<script>
export default {
  name: 'MyNodeTodoPanel',
  props: {
    todos: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false }
  }
}
</script>

<style scoped>
.my-node-todo-panel {
  margin-bottom: 18px;
  border: 1px solid #e8eef4;
  background: #fbfdff;
}
.my-node-todo-panel >>> .ant-card-body {
  padding: 15px 18px;
}
.my-node-todo-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.my-node-todo-title {
  color: #263746;
  font-size: 15px;
  font-weight: 700;
}
.my-node-todo-title .anticon {
  margin-right: 6px;
  color: #f0a643;
}
.my-node-todo-title .ant-badge {
  margin-left: 8px;
}
.my-node-todo-title .ant-badge >>> .ant-badge-count {
  box-shadow: none;
  background: #168cf0;
}
.my-node-todo-subtitle {
  margin-top: 4px;
  color: #8b98a6;
  font-size: 12px;
}
.my-node-todo-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.my-node-todo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid #e6edf4;
  border-radius: 4px;
  background: #fff;
}
.my-node-todo-content {
  min-width: 0;
  flex: 1;
}
.my-node-todo-project {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: #263746;
  font-size: 13px;
  font-weight: 700;
}
.my-node-todo-project-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.my-node-todo-node-name {
  flex: none;
  max-width: 46%;
  overflow: hidden;
  padding: 2px 7px;
  border: 1px solid #9cccf5;
  border-radius: 3px;
  background: #eef7ff;
  color: #176eb8;
  font-size: 12px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.my-node-todo-meta {
  overflow: hidden;
  margin-top: 3px;
  color: #6f7f8d;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.my-node-todo-details {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 7px;
  color: #8b98a6;
  font-size: 11px;
}
.my-node-todo-details .ant-tag {
  margin-right: 0;
  font-size: 11px;
}
.my-node-todo-details .anticon {
  margin-right: 2px;
}
.my-node-todo-empty-help {
  color: #8b98a6;
  font-size: 12px;
}
@media (max-width: 1100px) {
  .my-node-todo-list {
    grid-template-columns: 1fr;
  }
}
</style>
