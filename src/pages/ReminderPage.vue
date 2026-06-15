<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { NCard, NDataTable, NSpin, NText, NTag } from 'naive-ui'
import { useRouter } from 'vue-router'
import { useApi } from '@/composables/useApi'
import { formatDate, calcDaysUntil, calcDaysSince } from '@/lib/utils'
import { SPECIES_OPTIONS } from '../../shared/types'

const router = useRouter()
const { get } = useApi()

const loading = ref(true)
const vaccinationReminders = ref<any[]>([])
const overdueAnimals = ref<any[]>([])

function getLabel(options: { label: string; value: string }[], value: string) {
  return options.find(o => o.value === value)?.label || value
}

const vaccColumns = [
  { title: '动物名', key: 'animalName' },
  { title: '疫苗名', key: 'vaccineName' },
  { title: '下次到期', key: 'nextDueDate', render: (row: any) => formatDate(row.nextDueDate) },
  {
    title: '距到期天数',
    key: 'daysUntilDue',
    render: (row: any) => {
      const d = calcDaysUntil(row.nextDueDate)
      return h(NText, { type: d <= 3 ? 'error' : d <= 7 ? 'warning' : 'default' }, { default: () => `${d} 天` })
    },
  },
  { title: '兽医', key: 'veterinarian' },
]

const overdueColumns = [
  {
    title: '名字',
    key: 'name',
    render: (row: any) =>
      h('a', { onClick: () => router.push(`/animals/${row.id}`), style: 'cursor:pointer;color:#E8722A' }, row.name),
  },
  { title: '物种', key: 'species', render: (row: any) => getLabel(SPECIES_OPTIONS, row.species) },
  { title: '品种', key: 'breed' },
  { title: '收容日期', key: 'intakeDate', render: (row: any) => formatDate(row.intakeDate) },
  {
    title: '已收容天数',
    key: 'daysInShelter',
    render: (row: any) => {
      const d = calcDaysSince(row.intakeDate)
      return h(NTag, { type: d > 60 ? 'error' : 'warning', size: 'small' }, { default: () => `${d} 天` })
    },
  },
]

onMounted(async () => {
  try {
    const [v, o] = await Promise.all([
      get<any[]>('/api/vaccinations/reminders'),
      get<any[]>('/api/animals/overdue'),
    ])
    vaccinationReminders.value = v
    overdueAnimals.value = o
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <NSpin :show="loading">
    <NCard title="疫苗到期提醒" style="margin-bottom:16px">
      <NDataTable :columns="vaccColumns" :data="vaccinationReminders" :bordered="false" size="small" />
      <NText v-if="!vaccinationReminders.length" depth="3">暂无疫苗到期提醒</NText>
    </NCard>

    <NCard title="超期未领养动物">
      <NDataTable :columns="overdueColumns" :data="overdueAnimals" :bordered="false" size="small" />
      <NText v-if="!overdueAnimals.length" depth="3">暂无超期动物</NText>
    </NCard>
  </NSpin>
</template>
