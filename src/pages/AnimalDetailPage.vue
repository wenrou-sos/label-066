<script setup lang="ts">
import { ref, onMounted, h, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  NPageHeader, NGrid, NGridItem, NCard, NImageGroup, NImage, NUpload, NButton,
  NTabs, NTabPane, NDescriptions, NDescriptionsItem, NTag, NDataTable, NModal,
  NForm, NFormItem, NInput, NDatePicker, NSpace, NSpin, NText, useMessage,
} from 'naive-ui'
import QRCode from 'qrcode'
import { useApi } from '@/composables/useApi'
import { formatDate, formatDateTime } from '@/lib/utils'
import type { Animal, AdoptionApplication, Vaccination } from '../../shared/types'
import {
  SPECIES_OPTIONS, AGE_GROUP_OPTIONS, GENDER_OPTIONS,
  HEALTH_STATUS_OPTIONS, SIZE_OPTIONS, ANIMAL_STATUS_OPTIONS,
  APPLICATION_STATUS_OPTIONS,
} from '../../shared/types'

const router = useRouter()
const route = useRoute()
const { get, post, put, del } = useApi()
const message = useMessage()

const animalId = computed(() => route.params.id as string)
const loading = ref(true)
const animal = ref<Animal | null>(null)
const applications = ref<AdoptionApplication[]>([])

const showVaccineModal = ref(false)
const showSterModal = ref(false)
const showShareModal = ref(false)
const qrDataUrl = ref('')
const saving = ref(false)

const vaccineForm = ref({
  vaccineName: '',
  vaccinateDate: null as number | null,
  nextDueDate: null as number | null,
  veterinarian: '',
  notes: '',
})

const sterForm = ref({
  surgeryDate: null as number | null,
  veterinarian: '',
  notes: '',
})

function getLabel(options: { label: string; value: string }[], value: string | null | undefined) {
  if (!value) return '-'
  return options.find(o => o.value === value)?.label || value
}

function formatTimestamp(ts: number | null): string | null {
  if (!ts) return null
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const vaccColumns = [
  { title: '疫苗名称', key: 'vaccineName' },
  { title: '接种日期', key: 'vaccinateDate', render: (row: Vaccination) => formatDate(row.vaccinateDate) },
  { title: '下次到期', key: 'nextDueDate', render: (row: Vaccination) => formatDate(row.nextDueDate) },
  { title: '兽医', key: 'veterinarian' },
  { title: '备注', key: 'notes' },
]

const appColumns = [
  { title: '申请人', key: 'applicantName' },
  { title: '联系电话', key: 'applicantPhone' },
  { title: '住房类型', key: 'housingType', render: (row: AdoptionApplication) => row.housingType === 'own' ? '自有住房' : '租房' },
  { title: '申请状态', key: 'status', render: (row: AdoptionApplication) => getLabel(APPLICATION_STATUS_OPTIONS, row.status) },
  { title: '申请时间', key: 'createdAt', render: (row: AdoptionApplication) => formatDateTime(row.createdAt) },
]

async function loadAnimal() {
  loading.value = true
  try {
    const [a, apps] = await Promise.all([
      get<Animal>(`/api/animals/${animalId.value}`),
      get<AdoptionApplication[]>(`/api/applications?animalId=${animalId.value}`),
    ])
    animal.value = a
    applications.value = apps
  } finally {
    loading.value = false
  }
}

function handleUpload({ file, onFinish, onError }: any) {
  const formData = new FormData()
  formData.append('photo', file.file)
  fetch(`/api/animals/${animalId.value}/photos`, { method: 'POST', body: formData })
    .then(res => res.json())
    .then(json => {
      if (json.code === 0) {
        onFinish()
        loadAnimal()
        message.success('上传成功')
      } else {
        onError()
        message.error(json.message || '上传失败')
      }
    })
    .catch(() => {
      onError()
      message.error('上传失败')
    })
}

async function handleDeletePhoto(photoId: number) {
  try {
    await del(`/api/animals/${animalId.value}/photos/${photoId}`)
    message.success('删除成功')
    loadAnimal()
  } catch { /* useApi handles error */ }
}

async function handleAddVaccine() {
  if (!vaccineForm.value.vaccineName) {
    message.warning('请输入疫苗名称')
    return
  }
  saving.value = true
  try {
    await post('/api/vaccinations', {
      animalId: Number(animalId.value),
      vaccineName: vaccineForm.value.vaccineName,
      vaccinateDate: formatTimestamp(vaccineForm.value.vaccinateDate),
      nextDueDate: formatTimestamp(vaccineForm.value.nextDueDate),
      veterinarian: vaccineForm.value.veterinarian,
      notes: vaccineForm.value.notes,
    })
    message.success('添加成功')
    showVaccineModal.value = false
    vaccineForm.value = { vaccineName: '', vaccinateDate: null, nextDueDate: null, veterinarian: '', notes: '' }
    loadAnimal()
  } finally {
    saving.value = false
  }
}

async function handleAddSterilization() {
  if (!sterForm.value.surgeryDate) {
    message.warning('请选择手术日期')
    return
  }
  saving.value = true
  try {
    await post('/api/sterilizations', {
      animalId: Number(animalId.value),
      surgeryDate: formatTimestamp(sterForm.value.surgeryDate),
      veterinarian: sterForm.value.veterinarian,
      notes: sterForm.value.notes,
    })
    message.success('添加成功')
    showSterModal.value = false
    sterForm.value = { surgeryDate: null, veterinarian: '', notes: '' }
    loadAnimal()
  } finally {
    saving.value = false
  }
}

async function handleShare() {
  const url = `${window.location.origin}/adopt/${animalId.value}`
  try {
    qrDataUrl.value = await QRCode.toDataURL(url, { width: 200 })
  } catch {
    qrDataUrl.value = ''
  }
  showShareModal.value = true
}

const mainPhoto = computed(() => animal.value?.photos?.find(p => p.isMain) || animal.value?.photos?.[0])

onMounted(() => loadAnimal())
</script>

<template>
  <NSpin :show="loading">
    <NPageHeader :title="animal?.name || '动物详情'" @back="router.back()">
      <template #extra>
        <NButton @click="handleShare">分享</NButton>
      </template>
    </NPageHeader>

    <NGrid :cols="2" :x-gap="20" style="margin-top:16px" v-if="animal">
      <NGridItem>
        <NCard title="照片">
          <NImageGroup>
            <NImage
              v-if="mainPhoto"
              :src="mainPhoto.url"
              :width="400"
              object-fit="cover"
              style="border-radius:8px;margin-bottom:12px"
            />
            <NText v-else depth="3">暂无照片</NText>
            <NSpace :size="8" style="margin-top:8px">
              <div v-for="photo in animal.photos" :key="photo.id" style="position:relative;display:inline-block">
                <NImage :src="photo.url" :width="80" :height="80" object-fit="cover" style="border-radius:4px" />
                <NButton
                  size="tiny" quaternary circle type="error"
                  style="position:absolute;top:2px;right:2px"
                  @click="handleDeletePhoto(photo.id)"
                >×</NButton>
              </div>
            </NSpace>
          </NImageGroup>
          <div style="margin-top:12px">
            <NUpload :custom-request="handleUpload" :show-file-list="false" accept="image/*">
              <NButton size="small">上传照片</NButton>
            </NUpload>
          </div>
        </NCard>
      </NGridItem>

      <NGridItem>
        <NTabs type="line">
          <NTabPane name="basic" tab="基本信息">
            <NDescriptions bordered :column="2" label-placement="left" size="small">
              <NDescriptionsItem label="名字">{{ animal.name }}</NDescriptionsItem>
              <NDescriptionsItem label="物种">{{ getLabel(SPECIES_OPTIONS, animal.species) }}</NDescriptionsItem>
              <NDescriptionsItem label="品种">{{ animal.breed || '-' }}</NDescriptionsItem>
              <NDescriptionsItem label="年龄段">{{ getLabel(AGE_GROUP_OPTIONS, animal.ageGroup) }}</NDescriptionsItem>
              <NDescriptionsItem label="性别">{{ getLabel(GENDER_OPTIONS, animal.gender) }}</NDescriptionsItem>
              <NDescriptionsItem label="体型">{{ getLabel(SIZE_OPTIONS, animal.size) }}</NDescriptionsItem>
              <NDescriptionsItem label="健康状况">
                <NTag :type="animal.healthStatus === 'healthy' ? 'success' : animal.healthStatus === 'treatment' ? 'warning' : 'info'" size="small">
                  {{ getLabel(HEALTH_STATUS_OPTIONS, animal.healthStatus) }}
                </NTag>
              </NDescriptionsItem>
              <NDescriptionsItem label="状态">
                <NTag :type="animal.status === 'sheltered' ? 'info' : animal.status === 'adopted' ? 'success' : 'default'" size="small">
                  {{ getLabel(ANIMAL_STATUS_OPTIONS, animal.status) }}
                </NTag>
              </NDescriptionsItem>
              <NDescriptionsItem label="超期">
                <NTag v-if="animal.isOverdue" type="warning" size="small">超期</NTag>
                <NText v-else depth="3">否</NText>
              </NDescriptionsItem>
              <NDescriptionsItem label="发现地点">{{ animal.foundLocation || '-' }}</NDescriptionsItem>
              <NDescriptionsItem label="发现日期">{{ formatDate(animal.foundDate) }}</NDescriptionsItem>
              <NDescriptionsItem label="入收日期">{{ formatDate(animal.intakeDate) }}</NDescriptionsItem>
              <NDescriptionsItem label="描述" :span="2">{{ animal.description || '-' }}</NDescriptionsItem>
            </NDescriptions>
            <NButton type="primary" size="small" style="margin-top:12px" @click="router.push(`/animals/new?id=${animal.id}`)">编辑</NButton>
          </NTabPane>

          <NTabPane name="medical" tab="医疗记录">
            <NCard size="small" title="疫苗接种记录" style="margin-bottom:12px">
              <template #header-extra>
                <NButton size="small" @click="showVaccineModal = true">添加疫苗</NButton>
              </template>
              <NDataTable :columns="vaccColumns" :data="animal.vaccinations" :bordered="false" size="small" />
              <NText v-if="!animal.vaccinations?.length" depth="3">暂无记录</NText>
            </NCard>
            <NCard size="small" title="绝育信息">
              <template #header-extra>
                <NButton v-if="!animal.sterilization" size="small" @click="showSterModal = true">添加绝育</NButton>
              </template>
              <NDescriptions v-if="animal.sterilization" bordered :column="1" label-placement="left" size="small">
                <NDescriptionsItem label="手术日期">{{ formatDate(animal.sterilization.surgeryDate) }}</NDescriptionsItem>
                <NDescriptionsItem label="兽医">{{ animal.sterilization.veterinarian || '-' }}</NDescriptionsItem>
                <NDescriptionsItem label="备注">{{ animal.sterilization.notes || '-' }}</NDescriptionsItem>
              </NDescriptions>
              <NText v-else depth="3">暂无绝育记录</NText>
            </NCard>
          </NTabPane>

          <NTabPane name="adoption" tab="领养信息">
            <NDataTable :columns="appColumns" :data="applications" :bordered="false" size="small" />
            <NText v-if="!applications.length" depth="3">暂无领养申请</NText>
          </NTabPane>
        </NTabs>
      </NGridItem>
    </NGrid>

    <NModal v-model:show="showVaccineModal" preset="dialog" title="添加疫苗记录" positive-text="提交" negative-text="取消" :loading="saving" @positive-click="handleAddVaccine">
      <NForm label-placement="left" label-width="80">
        <NFormItem label="疫苗名称"><NInput v-model:value="vaccineForm.vaccineName" placeholder="请输入" /></NFormItem>
        <NFormItem label="接种日期"><NDatePicker v-model:value="vaccineForm.vaccinateDate" type="date" style="width:100%" /></NFormItem>
        <NFormItem label="下次到期"><NDatePicker v-model:value="vaccineForm.nextDueDate" type="date" style="width:100%" /></NFormItem>
        <NFormItem label="兽医"><NInput v-model:value="vaccineForm.veterinarian" placeholder="请输入" /></NFormItem>
        <NFormItem label="备注"><NInput v-model:value="vaccineForm.notes" type="textarea" placeholder="请输入" /></NFormItem>
      </NForm>
    </NModal>

    <NModal v-model:show="showSterModal" preset="dialog" title="添加绝育记录" positive-text="提交" negative-text="取消" :loading="saving" @positive-click="handleAddSterilization">
      <NForm label-placement="left" label-width="80">
        <NFormItem label="手术日期"><NDatePicker v-model:value="sterForm.surgeryDate" type="date" style="width:100%" /></NFormItem>
        <NFormItem label="兽医"><NInput v-model:value="sterForm.veterinarian" placeholder="请输入" /></NFormItem>
        <NFormItem label="备注"><NInput v-model:value="sterForm.notes" type="textarea" placeholder="请输入" /></NFormItem>
      </NForm>
    </NModal>

    <NModal v-model:show="showShareModal" preset="card" title="分享" style="width:320px">
      <div style="text-align:center">
        <img v-if="qrDataUrl" :src="qrDataUrl" style="width:200px;height:200px" />
        <NText depth="3" style="display:block;margin-top:8px">扫描二维码查看动物详情</NText>
      </div>
    </NModal>
  </NSpin>
</template>
