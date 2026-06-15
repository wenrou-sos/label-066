import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '../../shared/types'

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const isLoggedIn = computed(() => !!user.value)

  function loadFromStorage() {
    const stored = localStorage.getItem('user')
    if (stored) {
      try {
        user.value = JSON.parse(stored)
      } catch {
        localStorage.removeItem('user')
      }
    }
  }

  async function login(username: string, password: string) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })
    const json = await res.json()
    if (json.code === 0) {
      user.value = json.data
      localStorage.setItem('user', JSON.stringify(json.data))
      return json.data
    }
    throw new Error(json.message || '登录失败')
  }

  function logout() {
    user.value = null
    localStorage.removeItem('user')
  }

  loadFromStorage()

  return { user, isLoggedIn, login, logout }
})
