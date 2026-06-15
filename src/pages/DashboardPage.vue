<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { useRouter } from 'vue-router'
import {
  NGrid, NGridItem, NCard, NText, NDataTable, NSpin, NIcon,
} from 'naive-ui'
import { HomeOutline, HeartOutline, DocumentTextOutline } from '@vicons/ionicons5'
import { useApi } from '@/composables/useApi'
import { formatDate, calcDaysSince, calcDaysUntil } from '@/lib/utils'
import type { DashboardStats } from '../../shared/types'
import { SPECIES_OPTIONS } from '../../shared/types'

const router = useRouter()
const { get } = useApi()

const loading = ref(true)
const stats = ref<DashboardStats | null>(null)
const overdueAnimals = ref<any[]>([])
const vaccinationReminders = ref<any[]>([])

function getLabel(options: { label: string; value: string }[], value: string) {
  return options.find(o => o.value === value)?.label || value
}

function calcDays(dateStr: string) {
  return calcDaysSince(dateStr)
}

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
  { title: '已收容天数', key: 'days', render: (row: any) => `${calcDays(row.intakeDate)} 天` },
]

const reminderColumns = [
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
]

onMounted(async () => {
  try {
    const [s, o, r] = await Promise.all([
      get<DashboardStats>('/api/dashboard/stats'),
      get<any[]>('/api/animals/overdue'),
      get<any[]>('/api/vaccinations/reminders'),
    ])
    stats.value = s
    overdueAnimals.value = o
    vaccinationReminders.value = r
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <NSpin :show="loading">
    <NGrid :cols="3" :x-gap="16" :y-gap="16">
      <NGridItem>
        <NCard :style="{ borderLeft: '4px solid #E8722A' }">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div>
              <div style="font-size:32px;font-weight:700;color:#E8722A">{{ stats?.totalSheltered ?? '-' }}</div>
              <NText depth="3" style="margin-top:4px">在收总数</NText>
            </div>
            <NIcon size="40" color="#E8722A"><HomeOutline /></NIcon>
          </div>
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard :style="{ borderLeft: '4px solid #18A058' }">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div>
              <div style="font-size:32px;font-weight:700;color:#18A058">{{ stats?.monthlyAdopted ?? '-' }}</div>
              <NText depth="3" style="margin-top:4px">本月领养</NText>
            </div>
            <NIcon size="40" color="#18A058"><HeartOutline /></NIcon>
          </div>
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard :style="{ borderLeft: '4px solid #2080F0' }">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div>
              <div style="font-size:32px;font-weight:700;color:#2080F0">{{ stats?.pendingApplications ?? '-' }}</div>
              <NText depth="3" style="margin-top:4px">待审核申请</NText>
            </div>
            <NIcon size="40" color="#2080F0"><DocumentTextOutline /></NIcon>
          </div>
        </NCard>
      </NGridItem>
    </NGrid>

    <NGrid :cols="2" :x-gap="16" :y-gap="16" style="margin-top:16px">
      <NGridItem>
        <NCard title="超期未领养动物">
          <NDataTable :columns="overdueColumns" :data="overdueAnimals" :bordered="false" size="small" />
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard title="疫苗到期提醒">
          <NDataTable :columns="reminderColumns" :data="vaccinationReminders" :bordered="false" size="small" />
        </NCard>
      </NGridItem>
    </NGrid>
  </NSpin>
</template>
