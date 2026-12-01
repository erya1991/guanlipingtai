<template>
  <div class="x6-process-preview">
    <div class="x6-process-toolbar">
      <span><a-icon type="apartment" /> 项目关键流程预览<span v-if="versionLabel" class="x6-preview-version"> · {{ versionLabel }}</span></span>
      <div>
        <a-button size="small" @click="fitContent"><a-icon type="fullscreen" /> 适应画布</a-button>
        <span class="x6-preview-tip">滚轮缩放，按住鼠标拖动画布</span>
      </div>
    </div>
    <a-empty v-if="!nodes.length" class="x6-process-empty" description="暂无流程节点" />
    <div v-else ref="container" class="x6-process-canvas"></div>
  </div>
</template>

<script>
import { Graph, Shape } from '@antv/x6'

const NODE_WIDTH = 220
const NODE_HEIGHT = 118
const MAIN_START_X = 40
const MAIN_GAP_X = 290
const BRANCH_GAP_X = 275
const BRANCH_GAP_Y = 150
let processNodeRegistered = false

function escapeHtml (value) {
  return String(value || '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]))
}

function registerProcessNode () {
  if (processNodeRegistered) return
  Shape.HTML.register({
    shape: 'process-flow-node',
    width: NODE_WIDTH,
    height: NODE_HEIGHT,
    html (cell) {
      const data = cell.getData() || {}
      const div = document.createElement('div')
      div.className = `x6-process-node ${data.nodeClass || ''}`
      div.innerHTML = `
        <div class="x6-process-node__title">${escapeHtml(data.name)}</div>
        <div class="x6-process-node__content">${escapeHtml(data.content || '办理流程')}</div>
        <div class="x6-process-node__footer">${escapeHtml(data.footer || '待配置')}</div>
      `
      return div
    }
  })
  processNodeRegistered = true
}

export default {
  name: 'ProcessFlowPreview',
  props: {
    nodes: { type: Array, default: () => [] },
    lanes: { type: Array, default: () => [] },
    documentTypes: { type: Array, default: () => [] },
    versionLabel: { type: String, default: '' }
  },
  data () {
    return { graph: null }
  },
  mounted () {
    if (!this.nodes.length) return
    registerProcessNode()
    this.createGraph()
    this.$nextTick(() => {
      this.resizeGraph()
      this.renderGraph()
    })
    window.addEventListener('resize', this.resizeGraph)
  },
  beforeDestroy () {
    window.removeEventListener('resize', this.resizeGraph)
    if (this.graph) this.graph.dispose()
  },
  watch: {
    nodes: {
      deep: true,
      handler () {
        if (!this.graph && this.nodes.length) {
          this.$nextTick(() => {
            registerProcessNode()
            this.createGraph()
            this.resizeGraph()
            this.renderGraph()
          })
        } else {
          this.renderGraph()
        }
      }
    }
  },
  methods: {
    createGraph () {
      this.graph = new Graph({
        container: this.$refs.container,
        autoResize: false,
        background: { color: '#fbfcfe' },
        grid: false,
        interacting: false,
        panning: { enabled: true, eventTypes: ['leftMouseDown'] },
        mousewheel: { enabled: true, zoomAtMousePosition: true, minScale: 0.4, maxScale: 1.6 },
        connecting: { allowBlank: false }
      })
    },
    resizeGraph () {
      if (!this.graph || !this.$refs.container) return
      const { clientWidth, clientHeight } = this.$refs.container
      if (clientWidth > 0 && clientHeight > 0) this.graph.resize(clientWidth, clientHeight)
    },
    documentTypeLabel (code) {
      const type = this.documentTypes.find(item => item.code === code)
      return type ? type.name : '选择已完成单据'
    },
    nodePresentation (node) {
      if (node.isInitial) return { content: '审批通过自动完成', footer: '系统审批节点' }
      if (node.type === 'UPLOAD') return { content: '凭证提交成功自动完成', footer: (node.operators || []).join('、') || '待配置' }
      return { content: this.documentTypeLabel(node.completedDocumentType), footer: (node.operators || []).join('、') || '待配置' }
    },
    renderGraph () {
      if (!this.graph || !this.nodes.length) return
      this.graph.clearCells()
      const enabledNodes = this.nodes.filter(node => node.enabled !== false)
      const initialNode = enabledNodes.find(node => node.isInitial)
      const marketingNodes = enabledNodes.filter(node => node.lane === '营销前置').sort((a, b) => a.order - b.order)
      if (initialNode && !marketingNodes.some(node => node.id === initialNode.id)) marketingNodes.unshift(initialNode)
      const mainNodeIds = new Set(marketingNodes.map(node => node.id))
      const branchNodes = enabledNodes.filter(node => !mainNodeIds.has(node.id))
      const branchLanes = this.lanes.filter(lane => lane.name !== '营销前置').map(lane => ({
        lane: lane.name,
        nodes: branchNodes.filter(node => node.lane === lane.name).sort((a, b) => a.order - b.order)
      })).filter(branch => branch.nodes.length)
      const knownLaneNames = new Set(branchLanes.map(branch => branch.lane))
      branchNodes.filter(node => !knownLaneNames.has(node.lane)).forEach(node => {
        branchLanes.push({ lane: node.lane, nodes: [node] })
      })

      const positions = {}
      const virtualHeight = Math.max(760, branchLanes.length * BRANCH_GAP_Y + 80)
      const mainY = Math.round(virtualHeight / 2 - NODE_HEIGHT / 2)
      marketingNodes.forEach((node, index) => {
        positions[node.id] = { x: MAIN_START_X + index * MAIN_GAP_X, y: mainY }
      })
      const branchStartX = MAIN_START_X + Math.max(marketingNodes.length, 1) * MAIN_GAP_X + 20
      branchLanes.forEach((branch, branchIndex) => {
        branch.nodes.forEach((node, nodeIndex) => {
          positions[node.id] = { x: branchStartX + nodeIndex * BRANCH_GAP_X, y: 30 + branchIndex * BRANCH_GAP_Y }
        })
      })

      enabledNodes.forEach(node => {
        const point = positions[node.id] || { x: branchStartX, y: 30 }
        const presentation = this.nodePresentation(node)
        this.graph.addNode({
          id: node.id,
          shape: 'process-flow-node',
          x: point.x,
          y: point.y,
          data: {
            name: node.name,
            content: presentation.content,
            footer: presentation.footer,
            nodeClass: node.isInitial ? 'is-initial' : ''
          },
          zIndex: 2
        })
      })

      enabledNodes.forEach(node => {
        ;(node.predecessorIds || []).forEach(sourceId => {
          if (positions[sourceId] && positions[node.id]) this.addEdge(sourceId, node.id)
        })
      })
      this.$nextTick(this.fitContent)
    },
    addEdge (source, target) {
      this.graph.addEdge({
        source: { cell: source, anchor: { name: 'right' } },
        target: { cell: target, anchor: { name: 'left' } },
        router: { name: 'manhattan', args: { padding: 16 } },
        connector: { name: 'rounded' },
        attrs: { line: { stroke: '#647482', strokeWidth: 1.25, targetMarker: { name: 'block', width: 7, height: 7 } } },
        zIndex: 1
      })
    },
    fitContent () {
      if (!this.graph) return
      this.graph.zoomToFit({ padding: 26, maxScale: 1 })
      this.graph.centerContent()
    }
  }
}
</script>

<style>
.x6-process-preview{margin-top:18px;overflow:hidden;border:1px solid #dfe7ef;border-radius:4px;background:#fbfcfe}.x6-process-toolbar{height:48px;padding:0 14px;border-bottom:1px solid #e8eef4;display:flex;align-items:center;justify-content:space-between;color:#334a5c;font-size:14px;font-weight:700}.x6-process-toolbar>div{display:flex;align-items:center;gap:10px}.x6-preview-version{color:#1677ff;font-size:12px}.x6-preview-tip{font-size:12px;color:#91a0ae;font-weight:400}.x6-process-canvas{position:relative;width:100%;height:680px;min-width:0;overflow:hidden}.x6-process-canvas .x6-graph,.x6-process-canvas .x6-graph-svg{overflow:hidden!important}.x6-process-empty{padding:90px 0}.x6-process-node{width:100%;height:100%;display:flex;flex-direction:column;border:1px solid #5c6974;background:#fff;box-sizing:border-box;overflow:hidden;font-family:'Noto Sans SC','Microsoft YaHei',sans-serif}.x6-process-node__title{padding:8px 7px;border-bottom:1px solid #667580;color:#3182cc;font-size:12px;font-weight:700;line-height:1.35;text-align:center}.x6-process-node__content{flex:1;display:flex;align-items:center;justify-content:center;padding:10px;color:#263747;font-size:12px;font-weight:600;line-height:1.45;text-align:center}.x6-process-node__footer{padding:7px;background:#6f9bd3;color:#fff;font-size:10px;font-weight:600;line-height:1.3;text-align:center}.x6-process-node.is-initial{border-color:#1677ff}.x6-process-node.is-initial .x6-process-node__footer{background:#1677ff}
</style>
