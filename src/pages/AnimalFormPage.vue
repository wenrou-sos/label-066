<script setup lang="ts">
import { ref, onMounted, computed, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  NCard, NForm, NFormItem, NInput, NSelect, NDatePicker, NButton, NButtonGroup, NSpin, useMessage,
} from 'naive-ui'
import { useApi } from '@/composables/useApi'
import type { Animal } from '../../shared/types'
import {
  SPECIES_OPTIONS, AGE_GROUP_OPTIONS, GENDER_OPTIONS,
  HEALTH_STATUS_OPTIONS, SIZE_OPTIONS,
} from '../../shared/types'

const router = useRouter()
const route = useRoute()
const { get, post, put } = useApi()
const message = useMessage()

const isEdit = computed(() => !!route.query.id)
const editId = computed(() => route.query.id as string)
const loading = ref(false)
const saving = ref(false)

const formValue = reactive({
  name: '',
  species: null as string | null,
  breed: '',
  ageGroup: null as string | null,
  gender: null as string | null,
  healthStatus: null as string | null,
  size: null as string | null,
  foundLocation: '',
  foundDate: null as number | null,
  description: '',
  intakeDate: Date.now() as number | null,
})

function formatTimestamp(ts: number | null): string | null {
  if (!ts) return null
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

async function loadAnimal() {
  if (!editId.value) return
  loading.value = true
  try {
    const animal = await get<Animal>(`/api/animals/${editId.value}`)
    formValue.name = animal.name
    formValue.species = animal.species
    formValue.breed = animal.breed
    formValue.ageGroup = animal.ageGroup
    formValue.gender = animal.gender
    formValue.healthStatus = animal.healthStatus
    formValue.size = animal.size
    formValue.foundLocation = animal.foundLocation
    formValue.foundDate = animal.foundDate ? new Date(animal.foundDate).getTime() : null
    formValue.description = animal.description || ''
    formValue.intakeDate = animal.intakeDate ? new Date(animal.intakeDate).getTime() : null
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  if (!formValue.name) {
    message.warning('请输入动物名字')
    return
  }
  saving.value = true
  try {
    const payload = {
      name: formValue.name,
      species: formValue.species,
      breed: formValue.breed,
      ageGroup: formValue.ageGroup,
      gender: formValue.gender,
      healthStatus: formValue.healthStatus,
      size: formValue.size,
      foundLocation: formValue.foundLocation,
      foundDate: formatTimestamp(formValue.foundDate),
      description: formValue.description,
      intakeDate: formatTimestamp(formValue.intakeDate),
    }
    if (isEdit.value) {
      await put(`/api/animals/${editId.value}`, payload)
      message.success('更新成功')
    } else {
      await post('/api/animals', payload)
      message.success('创建成功')
    }
    router.push('/animals')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  if (isEdit.value) loadAnimal()
})
</script>

<template>
  <NSpin :show="loading">
    <NCard :title="isEdit ? '编辑动物信息' : '登记新动物'">
      <NForm label-placement="left" label-width="100">
        <NFormItem label="名字">
          <NInput v-model:value="formValue.name" placeholder="请输入动物名字" />
        </NFormItem>
        <NFormItem label="物种">
          <NSelect v-model:value="formValue.species" :options="SPECIES_OPTIONS" placeholder="请选择" />
        </NFormItem>
        <NFormItem label="品种">
          <NInput v-model:value="formValue.breed" placeholder="请输入品种" />
        </NFormItem>
        <NFormItem label="年龄段">
          <NSelect v-model:value="formValue.ageGroup" :options="AGE_GROUP_OPTIONS" placeholder="请选择" />
        </NFormItem>
        <NFormItem label="性别">
          <NSelect v-model:value="formValue.gender" :options="GENDER_OPTIONS" placeholder="请选择" />
        </NFormItem>
        <NFormItem label="健康状况">
          <NSelect v-model:value="formValue.healthStatus" :options="HEALTH_STATUS_OPTIONS" placeholder="请选择" />
        </NFormItem>
        <NFormItem label="体型">
          <NSelect v-model:value="formValue.size" :options="SIZE_OPTIONS" placeholder="请选择" />
        </NFormItem>
        <NFormItem label="发现地点">
          <NInput v-model:value="formValue.foundLocation" placeholder="请输入发现地点" />
        </NFormItem>
        <NFormItem label="发现日期">
          <NDatePicker v-model:value="formValue.foundDate" type="date" clearable style="width:100%" />
        </NFormItem>
        <NFormItem label="描述">
          <NInput v-model:value="formValue.description" type="textarea" :rows="4" placeholder="请输入描述" />
        </NFormItem>
        <NFormItem label="入收日期">
          <NDatePicker v-model:value="formValue.intakeDate" type="date" clearable style="width:100%" />
        </NFormItem>
        <NFormItem>
          <NButtonGroup>
            <NButton type="primary" :loading="saving" @click="handleSubmit">提交</NButton>
            <NButton @click="router.back()">取消</NButton>
          </NButtonGroup>
        </NFormItem>
      </NForm>
    </NCard>
  </NSpin>
</template>
