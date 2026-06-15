<script setup lang="ts">
import { ref, onMounted, h, reactive } from 'vue'
import { useRouter } from 'vue-router'
import {
  NSpace, NSelect, NInput, NButton, NDataTable, NImage, NTag, NPagination, NSpin, NText,
} from 'naive-ui'
import { useApi } from '@/composables/useApi'
import type { Animal, PaginatedData } from '../../shared/types'
import {
  SPECIES_OPTIONS, AGE_GROUP_OPTIONS, GENDER_OPTIONS,
  HEALTH_STATUS_OPTIONS, ANIMAL_STATUS_OPTIONS,
} from '../../shared/types'

const router = useRouter()
const { get } = useApi()

const loading = ref(false)
const animals = ref<Animal[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const filters = reactive({
  species: null as string | null,
  ageGroup: null as string | null,
  gender: null as string | null,
  healthStatus: null as string | null,
  status: null as string | null,
  keyword: '',
})

function getLabel(options: { label: string; value: string }[], value: string | null | undefined) {
  if (!value) return '-'
  return options.find(o => o.value === value)?.label || value
}

const columns = [
  {
    title: '照片',
    key: 'photos',
    width: 80,
    render: (row: Animal) => {
      const main = row.photos?.find(p => p.isMain) || row.photos?.[0]
      if (!main) return h(NText, { depth: 3 }, { default: () => '暂无' })
      return h(NImage, { width: 60, height: 60, src: main.url, objectFit: 'cover', style: 'border-radius:4px', previewSrc: main.url })
    },
  },
  { title: '名字', key: 'name', render: (row: Animal) => h('a', { onClick: () => router.push(`/animals/${row.id}`), style: 'cursor:pointer;color:#E8722A' }, row.name) },
  { title: '物种', key: 'species', render: (row: Animal) => getLabel(SPECIES_OPTIONS, row.species) },
  { title: '品种', key: 'breed' },
  { title: '年龄段', key: 'ageGroup', render: (row: Animal) => getLabel(AGE_GROUP_OPTIONS, row.ageGroup) },
  { title: '性别', key: 'gender', render: (row: Animal) => getLabel(GENDER_OPTIONS, row.gender) },
  { title: '健康状况', key: 'healthStatus', render: (row: Animal) => getLabel(HEALTH_STATUS_OPTIONS, row.healthStatus) },
  { title: '状态', key: 'status', render: (row: Animal) => getLabel(ANIMAL_STATUS_OPTIONS, row.status) },
  {
    title: '超期',
    key: 'isOverdue',
    render: (row: Animal) => row.isOverdue
      ? h(NTag, { type: 'warning', size: 'small' }, { default: () => '超期' })
      : h(NText, { depth: 3 }, { default: () => '-' }),
  },
  {
    title: '操作',
    key: 'actions',
    render: (row: Animal) => h(NButton, { size: 'small', onClick: () => router.push(`/animals/${row.id}`) }, { default: () => '查看' }),
  },
]

async function loadData() {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (filters.species) params.set('species', filters.species)
    if (filters.ageGroup) params.set('ageGroup', filters.ageGroup)
    if (filters.gender) params.set('gender', filters.gender)
    if (filters.healthStatus) params.set('healthStatus', filters.healthStatus)
    if (filters.status) params.set('status', filters.status)
    if (filters.keyword) params.set('keyword', filters.keyword)
    params.set('page', String(page.value))
    params.set('pageSize', String(pageSize.value))
    const result = await get<PaginatedData<Animal>>(`/api/animals?${params.toString()}`)
    animals.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  loadData()
}

function handlePageChange(p: number) {
  page.value = p
  loadData()
}

function handlePageSizeChange(ps: number) {
  pageSize.value = ps
  page.value = 1
  loadData()
}

onMounted(() => loadData())
</script>

<template>
  <NSpin :show="loading">
    <NSpace :size="12" align="center" style="margin-bottom:16px" wrap>
      <NSelect v-model:value="filters.species" :options="SPECIES_OPTIONS" clearable placeholder="物种" style="width:120px" />
      <NSelect v-model:value="filters.ageGroup" :options="AGE_GROUP_OPTIONS" clearable placeholder="年龄段" style="width:120px" />
      <NSelect v-model:value="filters.gender" :options="GENDER_OPTIONS" clearable placeholder="性别" style="width:100px" />
      <NSelect v-model:value="filters.healthStatus" :options="HEALTH_STATUS_OPTIONS" clearable placeholder="健康状况" style="width:120px" />
      <NSelect v-model:value="filters.status" :options="ANIMAL_STATUS_OPTIONS" clearable placeholder="状态" style="width:120px" />
      <NInput v-model:value="filters.keyword" clearable placeholder="搜索名字/品种/地点" style="width:200px" @keyup.enter="handleSearch" />
      <NButton type="primary" @click="handleSearch">搜索</NButton>
      <NButton type="primary" @click="router.push('/animals/new')">新增动物</NButton>
    </NSpace>

    <NDataTable :columns="columns" :data="animals" :bordered="false" :row-key="(row: Animal) => row.id" />

    <div style="display:flex;justify-content:flex-end;margin-top:16px">
      <NPagination
        :page="page"
        :page-size="pageSize"
        :item-count="total"
        :page-sizes="[10, 20, 50]"
        show-size-picker
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
      />
    </div>
  </NSpin>
</template>
