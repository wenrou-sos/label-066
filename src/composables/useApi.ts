import { useMessage } from 'naive-ui'
import type { ApiResponse } from '../../shared/types'

export function useApi() {
  const message = useMessage()

  async function request<T>(url: string, options?: RequestInit): Promise<T> {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
    const json: ApiResponse<T> = await res.json()
    if (json.code === 0) {
      return json.data
    }
    message.error(json.message || '请求失败')
    throw new Error(json.message)
  }

  function get<T>(url: string) {
    return request<T>(url)
  }

  function post<T>(url: string, data?: unknown) {
    return request<T>(url, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  function put<T>(url: string, data?: unknown) {
    return request<T>(url, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  function del<T>(url: string) {
    return request<T>(url, { method: 'DELETE' })
  }

  return { get, post, put, del }
}
