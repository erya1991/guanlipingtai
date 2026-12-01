<template>
  <div class="form-grid">
    <a-form-model-item v-if="relation" label="帮扶对象类型" required>
      <a-radio-group :value="type" @change="changeType($event.target.value)">
        <a-radio value="部门级">部门级</a-radio><a-radio value="项目级">项目级</a-radio>
      </a-radio-group>
    </a-form-model-item>
    <a-form-model-item label="所属分公司" required>
      <a-select :value="company" :allow-clear="relation" placeholder="请选择分公司" @change="$emit('change', { company: $event, targetId: undefined })">
        <a-select-option v-for="c in $store.db.companies" :key="c">{{ c }}</a-select-option>
      </a-select>
    </a-form-model-item>
    <a-form-model-item v-if="relation" :label="'帮扶' + unitLabel" required>
      <a-select :value="targetId" allow-clear :disabled="!company || !type" show-search option-filter-prop="children" :placeholder="'请选择' + unitLabel"
        @change="$emit('change', { targetId: $event })">
        <a-select-option v-for="unit in units" :key="unit.id">{{ unit.name }}</a-select-option>
      </a-select>
    </a-form-model-item>
    <a-form-model-item v-else label="所属部门/项目" required>
      <a-select :value="targetId ? type + '/' + targetId : undefined" :disabled="!company" show-search option-filter-prop="children"
        placeholder="请选择部门或项目" @change="chooseUnit">
        <a-select-opt-group v-for="group in unitGroups" :key="group.type" :label="group.label">
          <a-select-option v-for="unit in group.units" :key="group.type + '/' + unit.id" :value="group.type + '/' + unit.id">{{ unit.name }}</a-select-option>
        </a-select-opt-group>
      </a-select>
    </a-form-model-item>
    <template v-if="relation">
      <a-form-model-item :label="type === '项目级' ? '项目经理' : '分公司部门经理'"><div class="readonly-box">{{ selected ? selected.manager : '—' }}</div></a-form-model-item>
      <a-form-model-item label="联系方式"><div class="readonly-box">{{ selected ? selected.managerPhone : '—' }}</div></a-form-model-item>
    </template>
  </div>
</template>
<script>
import { DEPARTMENT, PROJECT } from '../utils/serviceData'

export default {
  name: 'OrgTargetFields',
  props: { type: String, company: String, targetId: String, relation: Boolean },
  computed: {
    unitLabel () { return this.type === '项目级' ? '项目' : '部门' },
    unitGroups () {
      const db = this.$store.db
      return [
        { type: DEPARTMENT, label: '部门', units: db.branchDepartments.filter(u => u.company === this.company) },
        { type: PROJECT, label: '项目', units: db.projects.filter(u => u.company === this.company) }
      ]
    },
    units () { return (this.type === '项目级' ? this.$store.db.projects : this.$store.db.branchDepartments).filter(x => x.company === this.company) },
    selected () { return this.units.find(x => x.id === this.targetId) }
  },
  methods: {
    changeType (type) { this.$emit('change', { type, targetId: undefined }) },
    chooseUnit (value) {
      const [type, targetId] = value.split('/')
      this.$emit('change', { type, targetId })
    }
  }
}
</script>
