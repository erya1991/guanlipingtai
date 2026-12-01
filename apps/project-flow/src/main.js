import Vue from 'vue'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/antd.css'
import App from './App.vue'
import './styles.css'
import './flow-styles.css'
import './flow-update.css'
import './actual-flow-map.css'
import './config-preview-update.css'
import './node-selection.css'
import './x6-preview-override.css'
import './iron-triangle.css'
import './node-record.css'
import './workbench-card.css'

Vue.use(Antd)
Vue.config.productionTip = false

new Vue({
  render: h => h(App)
}).$mount('#app')
