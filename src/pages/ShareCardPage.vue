<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import {
  NCard,
  NImage,
  NTag,
  NSpin,
} from 'naive-ui'
import QRCode from 'qrcode'
import { useApi } from '@/composables/useApi'
import {
  SPECIES_OPTIONS,
  AGE_GROUP_OPTIONS,
  GENDER_OPTIONS,
  SIZE_OPTIONS,
  HEALTH_STATUS_OPTIONS,
} from '../../shared/types'
import type { Animal } from '../../shared/types'

const route = useRoute()
const { get } = useApi()

const loading = ref(false)
const animal = ref<Animal | null>(null)
const qrDataUrl = ref('')

function getLabel(options: { label: string; value: string }[], value: string) {
  return options.find(o => o.value === value)?.label || value
}

function getHealthType(value: string): 'success' | 'warning' | 'error' {
  if (value === 'healthy') return 'success'
  if (value === 'treatment') return 'warning'
  return 'error'
}

function getMainPhoto() {
  if (!animal.value?.photos?.length) return ''
  const main = animal.value.photos.find(p => p.isMain)
  return main?.url || animal.value.photos[0]?.url || ''
}

function getSpeciesEmoji(value: string) {
  return value === 'cat' ? '🐱' : '🐶'
}

async function generateQR() {
  try {
    qrDataUrl.value = await QRCode.toDataURL(window.location.href, {
      width: 160,
      margin: 2,
      color: {
        dark: '#333333',
        light: '#FFFFFF',
      },
    })
  } catch {
    qrDataUrl.value = ''
  }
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

onMounted(async () => {
  await fetchAnimal()
  await generateQR()
})
</script>

<template>
  <div style="min-height: 100vh; background: linear-gradient(135deg, #FFF8F0, #FFE8D0); display: flex; align-items: center; justify-content: center; padding: 24px;">
    <NSpin :show="loading">
      <NCard
        v-if="animal"
        style="max-width: 500px; width: 100%; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 32px rgba(232,114,42,0.15);"
        :body-style="{ padding: 0 }"
      >
        <div v-if="getMainPhoto()" style="width: 100%; height: 300px; overflow: hidden; position: relative;">
          <NImage
            :src="getMainPhoto()"
            object-fit="cover"
            style="width: 100%; height: 300px;"
            :img-props="{ style: 'width:100%;height:300px;object-fit:cover;' }"
            :preview-disabled="true"
          />
          <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 80px; background: linear-gradient(transparent, rgba(0,0,0,0.4));"></div>
          <div style="position: absolute; bottom: 16px; left: 20px; font-size: 28px; font-weight: 700; color: #fff; text-shadow: 0 2px 8px rgba(0,0,0,0.3);">
            {{ getSpeciesEmoji(animal.species) }} {{ animal.name }}
          </div>
        </div>
        <div v-else style="width: 100%; height: 200px; background: linear-gradient(135deg, #E8722A, #F5A623); display: flex; align-items: center; justify-content: center; font-size: 80px; position: relative;">
          {{ getSpeciesEmoji(animal.species) }}
          <div style="position: absolute; bottom: 16px; left: 20px; font-size: 28px; font-weight: 700; color: #fff; text-shadow: 0 2px 8px rgba(0,0,0,0.3);">
            {{ animal.name }}
          </div>
        </div>

        <div style="padding: 24px;">
          <NTag :type="getHealthType(animal.healthStatus)" round style="margin-bottom: 20px;">
            {{ getLabel(HEALTH_STATUS_OPTIONS, animal.healthStatus) }}
          </NTag>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px;">
            <div style="padding: 12px; background: #FFF8F0; border-radius: 10px; text-align: center;">
              <div style="font-size: 12px; color: #999; margin-bottom: 4px;">物种</div>
              <div style="font-weight: 600; color: #333;">{{ getSpeciesEmoji(animal.species) }} {{ getLabel(SPECIES_OPTIONS, animal.species) }}</div>
            </div>
            <div style="padding: 12px; background: #FFF8F0; border-radius: 10px; text-align: center;">
              <div style="font-size: 12px; color: #999; margin-bottom: 4px;">品种</div>
              <div style="font-weight: 600; color: #333;">🐾 {{ animal.breed || '未知' }}</div>
            </div>
            <div style="padding: 12px; background: #FFF8F0; border-radius: 10px; text-align: center;">
              <div style="font-size: 12px; color: #999; margin-bottom: 4px;">年龄段</div>
              <div style="font-weight: 600; color: #333;">📅 {{ getLabel(AGE_GROUP_OPTIONS, animal.ageGroup) }}</div>
            </div>
            <div style="padding: 12px; background: #FFF8F0; border-radius: 10px; text-align: center;">
              <div style="font-size: 12px; color: #999; margin-bottom: 4px;">性别</div>
              <div style="font-weight: 600; color: #333;">{{ animal.gender === 'male' ? '♂️' : '♀️' }} {{ getLabel(GENDER_OPTIONS, animal.gender) }}</div>
            </div>
            <div style="padding: 12px; background: #FFF8F0; border-radius: 10px; text-align: center;">
              <div style="font-size: 12px; color: #999; margin-bottom: 4px;">体型</div>
              <div style="font-weight: 600; color: #333;">📏 {{ getLabel(SIZE_OPTIONS, animal.size) }}</div>
            </div>
            <div style="padding: 12px; background: #FFF8F0; border-radius: 10px; text-align: center;">
              <div style="font-size: 12px; color: #999; margin-bottom: 4px;">绝育</div>
              <div style="font-weight: 600; color: #333;">{{ animal.sterilization ? '✅ 已绝育' : '❌ 未绝育' }}</div>
            </div>
          </div>

          <div v-if="animal.description" style="margin-bottom: 24px; padding: 16px; background: #FFF8F0; border-radius: 10px;">
            <div style="font-size: 14px; color: #666; line-height: 1.8;">
              {{ animal.description }}
            </div>
          </div>

          <div style="text-align: center; padding: 20px 0;">
            <div v-if="qrDataUrl" style="display: inline-block; padding: 16px; background: #fff; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08);">
              <img :src="qrDataUrl" alt="QR Code" style="width: 160px; height: 160px;" />
            </div>
            <div style="margin-top: 12px; font-size: 16px; font-weight: 600; color: #E8722A;">
              📱 扫码领养
            </div>
            <div style="margin-top: 4px; font-size: 13px; color: #999;">
              给 {{ animal.name }} 一个温暖的家
            </div>
          </div>
        </div>

        <div style="padding: 16px; background: linear-gradient(135deg, #E8722A, #F5A623); text-align: center;">
          <div style="color: #fff; font-size: 14px; font-weight: 500;">
            ❤️ 流浪动物收容所管理平台
          </div>
          <div style="color: rgba(255,255,255,0.8); font-size: 12px; margin-top: 4px;">
            每一只流浪动物都值得被爱
          </div>
        </div>
      </NCard>
    </NSpin>
  </div>
</template>
