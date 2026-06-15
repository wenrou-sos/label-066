<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { NConfigProvider, NMessageProvider, NDialogProvider } from 'naive-ui'
import { zhCN, dateZhCN } from 'naive-ui'
import MainLayout from '@/components/MainLayout.vue'

const route = useRoute()

const themeOverrides = {
  common: {
    primaryColor: '#E8722A',
    primaryColorHover: '#F08A45',
    primaryColorPressed: '#D0611F',
    primaryColorSuppl: '#E8722A',
  },
}

const isStandalonePage = computed(() => {
  return route.path.startsWith('/share/')
})
</script>

<template>
  <NConfigProvider :theme-overrides="themeOverrides" :locale="zhCN" :date-locale="dateZhCN">
    <NMessageProvider>
      <NDialogProvider>
        <MainLayout v-if="!isStandalonePage" />
        <router-view v-else />
      </NDialogProvider>
    </NMessageProvider>
  </NConfigProvider>
</template>
