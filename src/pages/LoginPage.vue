<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { NCard, NForm, NFormItem, NInput, NButton, useMessage } from 'naive-ui'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const message = useMessage()

const loading = ref(false)
const formValue = ref({ username: '', password: '' })

async function handleLogin() {
  if (!formValue.value.username || !formValue.value.password) {
    message.warning('请输入用户名和密码')
    return
  }
  loading.value = true
  try {
    await userStore.login(formValue.value.username, formValue.value.password)
    message.success('登录成功')
    router.push('/')
  } catch (e: any) {
    message.error(e.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div style="display:flex;justify-content:center;align-items:center;min-height:calc(100vh - 56px)">
    <NCard title="收容所管理系统登录" style="width:400px">
      <NForm @keyup.enter="handleLogin">
        <NFormItem label="用户名">
          <NInput v-model:value="formValue.username" placeholder="请输入用户名" />
        </NFormItem>
        <NFormItem label="密码">
          <NInput v-model:value="formValue.password" type="password" show-password-on="click" placeholder="请输入密码" />
        </NFormItem>
        <NButton type="primary" block :loading="loading" @click="handleLogin">登录</NButton>
      </NForm>
    </NCard>
  </div>
</template>
