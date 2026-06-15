<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NCard,
  NForm,
  NFormItem,
  NInput,
  NRadioGroup,
  NRadio,
  NSwitch,
  NButton,
  NButtonGroup,
  NSpace,
  NSpin,
  NImage,
  NTag,
  NDivider,
  useMessage,
  type FormInst,
  type FormRules,
} from 'naive-ui'
import { useApi } from '@/composables/useApi'
import { HOUSING_TYPE_OPTIONS, SPECIES_OPTIONS, AGE_GROUP_OPTIONS } from '../../shared/types'
import type { Animal, AdoptionApplication } from '../../shared/types'

const route = useRoute()
const router = useRouter()
const { get, post } = useApi()
const message = useMessage()

const loading = ref(false)
const submitting = ref(false)
const animal = ref<Animal | null>(null)
const formRef = ref<FormInst | null>(null)

const formValue = reactive({
  applicantName: '',
  applicantPhone: '',
  applicantEmail: '',
  housingType: null as 'rent' | 'own' | null,
  hasBalcony: false,
  balconySealed: false,
  petExperience: '',
  familyOpinion: '',
})

const rules: FormRules = {
  applicantName: [
    { required: true, message: '请输入您的姓名', trigger: 'blur' },
  ],
  applicantPhone: [
    { required: true, message: '请输入您的手机号码', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' },
  ],
  housingType: [
    { required: true, message: '请选择住房类型', trigger: 'change' },
  ],
}

function getSpeciesLabel(value: string) {
  return SPECIES_OPTIONS.find(o => o.value === value)?.label || value
}

function getAgeLabel(value: string) {
  return AGE_GROUP_OPTIONS.find(o => o.value === value)?.label || value
}

function getMainPhoto() {
  if (!animal.value?.photos?.length) return ''
  const main = animal.value.photos.find(p => p.isMain)
  return main?.url || animal.value.photos[0]?.url || ''
}

async function fetchAnimal() {
  loading.value = true
  try {
    const id = route.params.id
    const data = await get<Animal>(`/api/animals/${id}`)
    animal.value = data
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  submitting.value = true
  try {
    const payload = {
      animalId: Number(route.params.id),
      applicantName: formValue.applicantName,
      applicantPhone: formValue.applicantPhone,
      applicantEmail: formValue.applicantEmail,
      housingType: formValue.housingType,
      hasBalcony: formValue.hasBalcony,
      balconySealed: formValue.hasBalcony ? formValue.balconySealed : false,
      petExperience: formValue.petExperience,
      familyOpinion: formValue.familyOpinion,
    }
    await post<AdoptionApplication>('/api/applications', payload)
    message.success('🎉 领养申请提交成功！我们会尽快审核。')
    router.push(`/adopt/${route.params.id}`)
  } catch {
    // error handled by useApi
  } finally {
    submitting.value = false
  }
}

function handleCancel() {
  router.push(`/adopt/${route.params.id}`)
}

onMounted(() => {
  fetchAnimal()
})
</script>

<template>
  <NSpin :show="loading">
    <div style="max-width: 700px; margin: 0 auto;">
      <NCard title="🐾 领养申请" style="border-radius: 12px;">
        <div v-if="animal" style="display: flex; gap: 16px; padding: 16px; background: #FFF8F0; border-radius: 10px; margin-bottom: 24px; border: 1px solid #FFE0C0;">
          <div v-if="getMainPhoto()" style="width: 80px; height: 80px; border-radius: 10px; overflow: hidden; flex-shrink: 0;">
            <NImage
              :src="getMainPhoto()"
              object-fit="cover"
              :img-props="{ style: 'width:80px;height:80px;object-fit:cover;' }"
              :preview-disabled="true"
            />
          </div>
          <div v-else style="width: 80px; height: 80px; border-radius: 10px; background: #FFE0C0; display: flex; align-items: center; justify-content: center; font-size: 36px; flex-shrink: 0;">
            {{ animal.species === 'cat' ? '🐱' : '🐶' }}
          </div>
          <div>
            <div style="font-size: 18px; font-weight: 600; color: #333; margin-bottom: 4px;">
              {{ animal.name }}
            </div>
            <NSpace :size="8">
              <NTag size="small" round type="warning">{{ getSpeciesLabel(animal.species) }}</NTag>
              <NTag size="small" round>{{ animal.breed || '未知品种' }}</NTag>
              <NTag size="small" round type="info">{{ getAgeLabel(animal.ageGroup) }}</NTag>
            </NSpace>
          </div>
        </div>

        <NForm
          ref="formRef"
          :model="formValue"
          :rules="rules"
          label-placement="left"
          label-width="100px"
          require-mark-placement="right-hanging"
        >
          <div style="font-size: 16px; font-weight: 600; color: #E8722A; margin-bottom: 16px;">
            👤 个人信息
          </div>

          <NFormItem label="姓名" path="applicantName">
            <NInput v-model:value="formValue.applicantName" placeholder="请输入您的姓名" />
          </NFormItem>

          <NFormItem label="手机号码" path="applicantPhone">
            <NInput v-model:value="formValue.applicantPhone" placeholder="请输入手机号码" />
          </NFormItem>

          <NFormItem label="邮箱" path="applicantEmail">
            <NInput v-model:value="formValue.applicantEmail" placeholder="请输入邮箱地址（选填）" />
          </NFormItem>

          <div style="font-size: 16px; font-weight: 600; color: #E8722A; margin: 24px 0 16px;">
            🏠 居住情况
          </div>

          <NFormItem label="住房类型" path="housingType">
            <NRadioGroup v-model:value="formValue.housingType">
              <NSpace>
                <NRadio v-for="opt in HOUSING_TYPE_OPTIONS" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </NRadio>
              </NSpace>
            </NRadioGroup>
          </NFormItem>

          <NFormItem label="是否有阳台">
            <NSwitch v-model:value="formValue.hasBalcony" />
          </NFormItem>

          <NFormItem v-if="formValue.hasBalcony" label="阳台是否封窗">
            <NSwitch v-model:value="formValue.balconySealed" />
          </NFormItem>

          <div style="font-size: 16px; font-weight: 600; color: #E8722A; margin: 24px 0 16px;">
            🐱 养宠经历
          </div>

          <NFormItem label="养宠经历" path="petExperience">
            <NInput
              v-model:value="formValue.petExperience"
              type="textarea"
              :rows="4"
              placeholder="请描述您之前的养宠经历（选填）"
            />
          </NFormItem>

          <div style="font-size: 16px; font-weight: 600; color: #E8722A; margin: 24px 0 16px;">
            👨‍👩‍👧 家庭成员意见
          </div>

          <NFormItem label="家人意见" path="familyOpinion">
            <NInput
              v-model:value="formValue.familyOpinion"
              type="textarea"
              :rows="4"
              placeholder="请描述家庭成员对领养的意见（选填）"
            />
          </NFormItem>
        </NForm>

        <NDivider />

        <NSpace justify="center" :size="16">
          <NButtonGroup>
            <NButton type="primary" :loading="submitting" @click="handleSubmit" style="min-width: 120px;">
              提交申请 ❤️
            </NButton>
            <NButton @click="handleCancel">
              取消
            </NButton>
          </NButtonGroup>
        </NSpace>
      </NCard>
    </div>
  </NSpin>
</template>
