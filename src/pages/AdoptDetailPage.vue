<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NPageHeader,
  NGrid,
  NGi,
  NCard,
  NImage,
  NImageGroup,
  NDescriptions,
  NDescriptionsItem,
  NTag,
  NButton,
  NSpace,
  NSpin,
  NDivider,
  NInput,
  useMessage,
} from 'naive-ui'
import { useApi } from '@/composables/useApi'
import { formatDate } from '@/lib/utils'
import {
  SPECIES_OPTIONS,
  AGE_GROUP_OPTIONS,
  GENDER_OPTIONS,
  SIZE_OPTIONS,
  HEALTH_STATUS_OPTIONS,
  ANIMAL_STATUS_OPTIONS,
} from '../../shared/types'
import type { Animal } from '../../shared/types'

const route = useRoute()
const router = useRouter()
const { get } = useApi()
const message = useMessage()

const loading = ref(false)
const animal = ref<Animal | null>(null)
const selectedPhoto = ref('')

function getLabel(options: { label: string; value: string }[], value: string) {
  return options.find(o => o.value === value)?.label || value
}

function getHealthType(value: string): 'success' | 'warning' | 'error' {
  if (value === 'healthy') return 'success'
  if (value === 'treatment') return 'warning'
  return 'error'
}

function getStatusType(value: string): 'success' | 'warning' | 'info' {
  if (value === 'sheltered') return 'warning'
  if (value === 'adopted') return 'success'
  return 'info'
}

function getMainPhoto() {
  if (!animal.value?.photos?.length) return ''
  const main = animal.value.photos.find(p => p.isMain)
  return main?.url || animal.value.photos[0]?.url || ''
}

function handleBack() {
  router.push('/adopt')
}

function handleApply() {
  router.push(`/adopt/${route.params.id}/apply`)
}

const shareLink = ref('')

function generateShareLink() {
  const id = route.params.id
  shareLink.value = `${window.location.origin}/share/${id}`
}

function copyShareLink() {
  navigator.clipboard.writeText(shareLink.value).then(() => {
    message.success('链接已复制到剪贴板')
  }).catch(() => {
    message.error('复制失败，请手动复制')
  })
}

async function fetchAnimal() {
  loading.value = true
  try {
    const id = route.params.id
    const data = await get<Animal>(`/api/animals/${id}`)
    animal.value = data
    selectedPhoto.value = getMainPhoto()
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchAnimal()
  generateShareLink()
})
</script>

<template>
  <NSpin :show="loading">
    <div v-if="animal">
      <NPageHeader
        @back="handleBack"
        :title="animal.name"
        style="margin-bottom: 24px;"
      >
        <template #extra>
          <NSpace>
            <NTag :type="getStatusType(animal.status)" round>
              {{ getLabel(ANIMAL_STATUS_OPTIONS, animal.status) }}
            </NTag>
            <NTag v-if="animal.isOverdue" type="error" round>
              超期未领养
            </NTag>
          </NSpace>
        </template>
      </NPageHeader>

      <NGrid :cols="2" :x-gap="24">
        <NGi>
          <NCard style="border-radius: 12px; overflow: hidden;" :body-style="{ padding: 0 }">
            <div v-if="selectedPhoto" style="background: #f5f5f5; display: flex; align-items: center; justify-content: center; min-height: 400px;">
              <NImage
                :src="selectedPhoto"
                object-fit="contain"
                style="max-height: 400px; max-width: 100%;"
                :img-props="{ style: 'max-height:400px;max-width:100%;object-fit:contain;' }"
              />
            </div>
            <div v-else style="height: 400px; display: flex; align-items: center; justify-content: center; background: #FFF0E0; font-size: 80px;">
              {{ animal.species === 'cat' ? '🐱' : '🐶' }}
            </div>

            <div v-if="animal.photos && animal.photos.length > 1" style="padding: 12px; display: flex; gap: 8px; overflow-x: auto; background: #fafafa;">
              <NImageGroup>
                <div
                  v-for="photo in animal.photos"
                  :key="photo.id"
                  @click="selectedPhoto = photo.url"
                  style="width: 80px; height: 80px; flex-shrink: 0; border-radius: 8px; overflow: hidden; cursor: pointer; border: 2px solid transparent;"
                  :style="{ borderColor: selectedPhoto === photo.url ? '#E8722A' : 'transparent' }"
                >
                  <NImage
                    :src="photo.url"
                    object-fit="cover"
                    :img-props="{ style: 'width:80px;height:80px;object-fit:cover;' }"
                    :preview-disabled="true"
                  />
                </div>
              </NImageGroup>
            </div>
          </NCard>
        </NGi>

        <NGi>
          <NCard style="border-radius: 12px;">
            <NDescriptions :column="2" bordered label-placement="left" :label-style="{ fontWeight: 600, width: '100px' }">
              <NDescriptionsItem label="物种">
                <NTag size="small" :type="animal.species === 'cat' ? 'warning' : 'info'" round>
                  {{ getLabel(SPECIES_OPTIONS, animal.species) }}
                </NTag>
              </NDescriptionsItem>
              <NDescriptionsItem label="品种">{{ animal.breed || '未知' }}</NDescriptionsItem>
              <NDescriptionsItem label="年龄段">
                <NTag size="small" round type="info">
                  {{ getLabel(AGE_GROUP_OPTIONS, animal.ageGroup) }}
                </NTag>
              </NDescriptionsItem>
              <NDescriptionsItem label="性别">
                <NTag size="small" :type="animal.gender === 'male' ? 'info' : 'warning'" round>
                  {{ getLabel(GENDER_OPTIONS, animal.gender) }}
                </NTag>
              </NDescriptionsItem>
              <NDescriptionsItem label="体型">
                <NTag size="small" round>{{ getLabel(SIZE_OPTIONS, animal.size) }}</NTag>
              </NDescriptionsItem>
              <NDescriptionsItem label="健康状况">
                <NTag size="small" :type="getHealthType(animal.healthStatus)" round>
                  {{ getLabel(HEALTH_STATUS_OPTIONS, animal.healthStatus) }}
                </NTag>
              </NDescriptionsItem>
              <NDescriptionsItem label="发现地点" :span="2">{{ animal.foundLocation || '未知' }}</NDescriptionsItem>
              <NDescriptionsItem label="发现日期">{{ formatDate(animal.foundDate) }}</NDescriptionsItem>
              <NDescriptionsItem label="收容日期">{{ formatDate(animal.intakeDate) }}</NDescriptionsItem>
              <NDescriptionsItem label="绝育状况" :span="2">
                <NTag v-if="animal.sterilization" size="small" type="success" round>已绝育</NTag>
                <NTag v-else size="small" type="warning" round>未绝育</NTag>
              </NDescriptionsItem>
            </NDescriptions>

            <NDivider />

            <div v-if="animal.description" style="margin-bottom: 16px;">
              <div style="font-weight: 600; margin-bottom: 8px; color: #333;">🐾 关于 {{ animal.name }}</div>
              <div style="color: #666; line-height: 1.8;">{{ animal.description }}</div>
            </div>

            <div v-if="animal.vaccinations && animal.vaccinations.length > 0" style="margin-bottom: 16px;">
              <div style="font-weight: 600; margin-bottom: 8px; color: #333;">💉 疫苗记录</div>
              <NSpace :size="8" :wrap="true">
                <NTag v-for="v in animal.vaccinations" :key="v.id" size="small" type="success" round>
                  {{ v.vaccineName }}
                </NTag>
              </NSpace>
            </div>

            <NDivider />

            <NButton type="primary" size="large" block @click="handleApply" style="border-radius: 8px; font-size: 16px; height: 48px;">
              ❤️ 我要领养 {{ animal.name }}
            </NButton>
          </NCard>
        </NGi>
      </NGrid>

      <NCard style="border-radius: 12px; margin-top: 24px;">
        <div style="display: flex; align-items: center; gap: 16px;">
          <div style="font-weight: 600; color: #333;">🔗 分享给朋友</div>
          <NInput :value="shareLink" readonly style="flex: 1;" size="small" />
          <NButton type="primary" size="small" @click="copyShareLink">复制链接</NButton>
          <NButton size="small" @click="router.push(`/share/${route.params.id}`)" target="_blank">
            查看分享卡片
          </NButton>
        </div>
      </NCard>
    </div>
  </NSpin>
</template>
