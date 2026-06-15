<script setup lang="ts">
import { computed, h, type Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NLayout,
  NLayoutSider,
  NLayoutHeader,
  NLayoutContent,
  NMenu,
  NSpace,
  NText,
  NButton,
  NIcon,
} from 'naive-ui'
import {
  HomeOutline,
  PawOutline,
  DocumentTextOutline,
  NotificationsOutline,
  HeartOutline,
} from '@vicons/ionicons5'
import { useUserStore } from '@/stores/user'
import type { MenuOption } from 'naive-ui'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

function renderIcon(icon: Component) {
  return () => h(NIcon, null, { default: () => h(icon) })
}

const menuOptions: MenuOption[] = [
  { label: '首页看板', key: '/', icon: renderIcon(HomeOutline) },
  { label: '动物管理', key: '/animals', icon: renderIcon(PawOutline) },
  { label: '领养审核', key: '/applications', icon: renderIcon(DocumentTextOutline) },
  { label: '提醒中心', key: '/reminders', icon: renderIcon(NotificationsOutline) },
  { label: '领养浏览', key: '/adopt', icon: renderIcon(HeartOutline) },
]

const activeKey = computed(() => {
  const path = route.path
  if (path.startsWith('/animals')) return '/animals'
  if (path.startsWith('/applications')) return '/applications'
  if (path.startsWith('/reminders')) return '/reminders'
  if (path.startsWith('/adopt')) return '/adopt'
  return '/'
})

function handleMenuUpdate(key: string) {
  router.push(key)
}

function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>

<template>
  <NLayout has-sider style="height: 100vh">
    <NLayoutSider
      bordered
      :width="220"
      :native-scrollbar="false"
      content-style="padding: 0;"
      style="background-color: #2D2D2D;"
    >
      <div style="padding: 20px 16px 8px; text-align: center;">
        <NText style="font-size: 16px; font-weight: 700; color: #E8722A;">
          🐾 收容所管理
        </NText>
      </div>
      <NMenu
        :value="activeKey"
        :options="menuOptions"
        :inverted="true"
        @update:value="handleMenuUpdate"
      />
    </NLayoutSider>

    <NLayout>
      <NLayoutHeader bordered style="height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.08);">
        <NText style="font-size: 16px; font-weight: 600; color: #333;">
          流浪动物收容所管理平台
        </NText>
        <NSpace align="center" :size="12">
          <NText v-if="userStore.isLoggedIn" style="color: #666; font-size: 14px;">
            {{ userStore.user?.displayName || userStore.user?.username }}
          </NText>
          <NButton v-if="userStore.isLoggedIn" size="small" @click="handleLogout">
            退出登录
          </NButton>
          <NButton v-else size="small" type="primary" @click="router.push('/login')">
            登录
          </NButton>
        </NSpace>
      </NLayoutHeader>

      <NLayoutContent
        :native-scrollbar="false"
        content-style="padding: 20px;"
        style="background: #FFF8F0; height: calc(100vh - 56px);"
      >
        <router-view />
      </NLayoutContent>
    </NLayout>
  </NLayout>
</template>
