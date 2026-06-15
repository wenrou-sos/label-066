<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  NGrid,
  NGi,
  NCard,
  NSelect,
  NButton,
  NImage,
  NTag,
  NPagination,
  NSpace,
  NSpin,
  NEmpty,
} from 'naive-ui'
import { useApi } from '@/composables/useApi'
import {
  SPECIES_OPTIONS,
  AGE_GROUP_OPTIONS,
  GENDER_OPTIONS,
  SIZE_OPTIONS,
  HEALTH_STATUS_OPTIONS,
} from '../../shared/types'
import type { Animal, PaginatedData } from '../../shared/types'

const router = useRouter()
const { get } = useApi()

const loading = ref(false)
const animals = ref<Animal[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(9)

const filters = reactive({
  species: null as string | null,
  ageGroup: null as string | null,
  size: null as string | null,
  gender: null as string | null,
})

const speciesOptions = [{ label: '全部', value: null }, ...SPECIES_OPTIONS]
const ageGroupOptions = [{ label: '全部', value: null }, ...AGE_GROUP_OPTIONS]
const genderOptions = [{ label: '全部', value: null }, ...GENDER_OPTIONS]
const sizeOptions = [{ label: '全部', value: null }, ...SIZE_OPTIONS]

function getHealthLabel(value: string) {
  return HEALTH_STATUS_OPTIONS.find(o => o.value === value)?.label || value
}

function getHealthType(value: string): 'success' | 'warning' | 'error' {
  if (value === 'healthy') return 'success'
  if (value === 'treatment') return 'warning'
  return 'error'
}

function getSpeciesLabel(value: string) {
  return SPECIES_OPTIONS.find(o => o.value === value)?.label || value
}

function getAgeLabel(value: string) {
  return AGE_GROUP_OPTIONS.find(o => o.value === value)?.label || value
}

function getGenderLabel(value: string) {
  return GENDER_OPTIONS.find(o => o.value === value)?.label || value
}

function getSizeLabel(value: string) {
  return SIZE_OPTIONS.find(o => o.value === value)?.label || value
}

function getSpeciesColor(value: string) {
  return value === 'cat' ? '#E8722A' : '#5B9BD5'
}

function getGenderColor(value: string) {
  return value === 'male' ? '#5B9BD5' : '#E8722A'
}

async function fetchAnimals() {
  loading.value = true
  try {
    const params = new URLSearchParams()
    params.set('status', 'sheltered')
    params.set('page', String(page.value))
    params.set('pageSize', String(pageSize.value))
    if (filters.species) params.set('species', filters.species)
    if (filters.ageGroup) params.set('ageGroup', filters.ageGroup)
    if (filters.size) params.set('size', filters.size)
    if (filters.gender) params.set('gender', filters.gender)

    const data = await get<PaginatedData<Animal>>(`/api/animals?${params.toString()}`)
    animals.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  fetchAnimals()
}

function handleReset() {
  filters.species = null
  filters.ageGroup = null
  filters.size = null
  filters.gender = null
  page.value = 1
  fetchAnimals()
}

function handlePageChange(p: number) {
  page.value = p
  fetchAnimals()
}

function handlePageSizeChange(ps: number) {
  pageSize.value = ps
  page.value = 1
  fetchAnimals()
}

function goToDetail(id: number) {
  router.push(`/adopt/${id}`)
}

function getMainPhoto(animal: Animal) {
  const main = animal.photos?.find(p => p.isMain)
  return main?.url || animal.photos?.[0]?.url || ''
}

onMounted(() => {
  fetchAnimals()
})
</script>

<template>
  <div>
    <div style="background: linear-gradient(135deg, #E8722A, #F5A623); border-radius: 16px; padding: 48px 32px; text-align: center; margin-bottom: 24px;">
      <div style="font-size: 32px; font-weight: 700; color: #fff; margin-bottom: 12px;">
        🐾 给它们一个温暖的家 🐾
      </div>
      <div style="font-size: 18px; color: rgba(255,255,255,0.9);">
        每一只流浪动物都值得被爱 ❤️
      </div>
    </div>

    <NCard style="border-radius: 12px; margin-bottom: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
      <NSpace :size="16" align="center" :wrap="true">
        <NSelect
          v-model:value="filters.species"
          :options="speciesOptions"
          placeholder="物种"
          style="width: 120px;"
        />
        <NSelect
          v-model:value="filters.ageGroup"
          :options="ageGroupOptions"
          placeholder="年龄段"
          style="width: 120px;"
        />
        <NSelect
          v-model:value="filters.size"
          :options="sizeOptions"
          placeholder="体型"
          style="width: 120px;"
        />
        <NSelect
          v-model:value="filters.gender"
          :options="genderOptions"
          placeholder="性别"
          style="width: 120px;"
        />
        <NButton type="primary" @click="handleSearch">🔍 搜索</NButton>
        <NButton @click="handleReset">重置</NButton>
      </NSpace>
    </NCard>

    <NSpin :show="loading">
      <div v-if="!loading && animals.length === 0" style="padding: 60px 0;">
        <NEmpty description="暂无可领养的动物" />
      </div>

      <NGrid :cols="3" :x-gap="20" :y-gap="20" responsive="screen" item-responsive>
        <NGi v-for="animal in animals" :key="animal.id" span="3 m:1">
          <NCard
            hoverable
            style="border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08); transition: transform 0.2s, box-shadow 0.2s;"
            :body-style="{ padding: 0 }"
          >
            <div style="height: 200px; overflow: hidden; background: #f5f5f5;">
              <NImage
                v-if="getMainPhoto(animal)"
                :src="getMainPhoto(animal)"
                object-fit="cover"
                style="width: 100%; height: 200px;"
                :img-props="{ style: 'width:100%;height:200px;object-fit:cover;' }"
              />
              <div v-else style="width: 100%; height: 200px; display: flex; align-items: center; justify-content: center; background: #FFF0E0; font-size: 48px;">
                {{ animal.species === 'cat' ? '🐱' : '🐶' }}
              </div>
            </div>

            <div style="padding: 16px;">
              <div style="font-size: 18px; font-weight: 600; color: #333; margin-bottom: 10px;">
                {{ animal.name }}
              </div>

              <NSpace :size="8" :wrap="true" style="margin-bottom: 10px;">
                <NTag :color="{ color: getSpeciesColor(animal.species) + '18', textColor: getSpeciesColor(animal.species), borderColor: getSpeciesColor(animal.species) + '30' }" size="small" round>
                  {{ getSpeciesLabel(animal.species) }}
                </NTag>
                <NTag size="small" round type="info">
                  {{ getAgeLabel(animal.ageGroup) }}
                </NTag>
                <NTag :color="{ color: getGenderColor(animal.gender) + '18', textColor: getGenderColor(animal.gender), borderColor: getGenderColor(animal.gender) + '30' }" size="small" round>
                  {{ getGenderLabel(animal.gender) }}
                </NTag>
              </NSpace>

              <NSpace :size="8" align="center" style="margin-bottom: 14px;">
                <NTag :type="getHealthType(animal.healthStatus)" size="small" round>
                  {{ getHealthLabel(animal.healthStatus) }}
                </NTag>
              </NSpace>

              <NButton type="primary" block @click="goToDetail(animal.id)" style="border-radius: 8px;">
                了解详情 🐾
              </NButton>
            </div>
          </NCard>
        </NGi>
      </NGrid>

      <div v-if="total > 0" style="display: flex; justify-content: center; margin-top: 32px;">
        <NPagination
          :page="page"
          :page-size="pageSize"
          :item-count="total"
          :page-sizes="[9, 12, 18, 24]"
          show-size-picker
          @update:page="handlePageChange"
          @update:page-size="handlePageSizeChange"
        />
      </div>
    </NSpin>
  </div>
</template>
