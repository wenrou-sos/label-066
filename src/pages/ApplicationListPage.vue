<script setup lang="ts">
import { ref, onMounted, h, computed } from 'vue'
import {
  NSelect, NTabs, NTabPane, NDataTable, NModal, NForm, NFormItem,
  NRadioGroup, NRadioButton, NInput, NDatePicker, NButton, NTag, NSpace, NSpin, NText, useMessage,
} from 'naive-ui'
import { useApi } from '@/composables/useApi'
import { formatDateTime } from '@/lib/utils'
import type { AdoptionApplication } from '../../shared/types'
import { APPLICATION_STATUS_OPTIONS } from '../../shared/types'

const { get, put } = useApi()
const message = useMessage()

const loading = ref(true)
const allApplications = ref<AdoptionApplication[]>([])
const statusFilter = ref<string | null>(null)
const activeTab = ref('pending')

const showReviewModal = ref(false)
const reviewingApp = ref<AdoptionApplication | null>(null)
const saving = ref(false)
const reviewForm = ref({
  status: 'approved' as 'approved' | 'rejected',
  reviewNote: '',
  pickupDate: null as number | null,
})

function formatTimestamp(ts: number | null): string | null {
  if (!ts) return null
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const filteredApps = computed(() => {
  const tab = activeTab.value
  let list = allApplications.value
  if (statusFilter.value) {
    list = list.filter(a => a.status === statusFilter.value)
  }
  if (tab === 'pending') return list.filter(a => a.status === 'pending')
  if (tab === 'approved') return list.filter(a => a.status === 'approved')
  if (tab === 'rejected') return list.filter(a => a.status === 'rejected')
  return list
})

function getAnimalInfo(app: AdoptionApplication) {
  if (!app.animal) return '-'
  return `${app.animal.name}（${app.animal.species === 'cat' ? '猫' : '狗'} · ${app.animal.breed}）`
}

const columns = [
  { title: '申请人', key: 'applicantName' },
  { title: '联系电话', key: 'applicantPhone' },
  { title: '关联动物', key: 'animal', render: (row: AdoptionApplication) => getAnimalInfo(row) },
  { title: '住房类型', key: 'housingType', render: (row: AdoptionApplication) => row.housingType === 'own' ? '自有住房' : '租房' },
  { title: '申请时间', key: 'createdAt', render: (row: AdoptionApplication) => formatDateTime(row.createdAt) },
  {
    title: '操作',
    key: 'actions',
    render: (row: AdoptionApplication) =>
      row.status === 'pending'
        ? h(NButton, { size: 'small', type: 'primary', onClick: () => openReview(row) }, { default: () => '审核' })
        : h(NText, { depth: 3 }, { default: () => '已处理' }),
  },
]

function openReview(app: AdoptionApplication) {
  reviewingApp.value = app
  reviewForm.value = { status: 'approved', reviewNote: '', pickupDate: null }
  showReviewModal.value = true
}

async function handleReview() {
  if (!reviewingApp.value) return
  saving.value = true
  try {
    const payload: any = {
      status: reviewForm.value.status,
      reviewNote: reviewForm.value.reviewNote,
    }
    if (reviewForm.value.status === 'approved' && reviewForm.value.pickupDate) {
      payload.pickupDate = formatTimestamp(reviewForm.value.pickupDate)
    }
    await put(`/api/applications/${reviewingApp.value.id}/review`, payload)
    message.success('审核完成')
    showReviewModal.value = false
    loadData()
  } finally {
    saving.value = false
  }
}

async function loadData() {
  loading.value = true
  try {
    allApplications.value = await get<AdoptionApplication[]>('/api/applications')
  } finally {
    loading.value = false
  }
}

onMounted(() => loadData())
</script>

<template>
  <NSpin :show="loading">
    <NSpace :size="12" align="center" style="margin-bottom:16px">
      <NSelect
        v-model:value="statusFilter"
        :options="[{ label: '全部', value: '' }, ...APPLICATION_STATUS_OPTIONS]"
        clearable
        placeholder="筛选状态"
        style="width:140px"
      />
    </NSpace>

    <NTabs v-model:value="activeTab" type="line">
      <NTabPane name="pending" tab="待审核">
        <NDataTable :columns="columns" :data="filteredApps" :bordered="false" size="small" />
        <NText v-if="!filteredApps.length" depth="3">暂无待审核申请</NText>
      </NTabPane>
      <NTabPane name="approved" tab="已通过">
        <NDataTable :columns="columns" :data="filteredApps" :bordered="false" size="small" />
        <NText v-if="!filteredApps.length" depth="3">暂无已通过申请</NText>
      </NTabPane>
      <NTabPane name="rejected" tab="已拒绝">
        <NDataTable :columns="columns" :data="filteredApps" :bordered="false" size="small" />
        <NText v-if="!filteredApps.length" depth="3">暂无已拒绝申请</NText>
      </NTabPane>
    </NTabs>

    <NModal v-model:show="showReviewModal" preset="dialog" title="审核领养申请" positive-text="提交" negative-text="取消" :loading="saving" @positive-click="handleReview">
      <NForm label-placement="left" label-width="80">
        <NFormItem label="审核结果">
          <NRadioGroup v-model:value="reviewForm.status">
            <NRadioButton value="approved">通过</NRadioButton>
            <NRadioButton value="rejected">拒绝</NRadioButton>
          </NRadioGroup>
        </NFormItem>
        <NFormItem label="审核备注">
          <NInput v-model:value="reviewForm.reviewNote" type="textarea" :rows="3" placeholder="请输入审核备注" />
        </NFormItem>
        <NFormItem v-if="reviewForm.status === 'approved'" label="领养日期">
          <NDatePicker v-model:value="reviewForm.pickupDate" type="date" style="width:100%" />
        </NFormItem>
      </NForm>
    </NModal>
  </NSpin>
</template>
