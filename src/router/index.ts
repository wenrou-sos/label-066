import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/pages/DashboardPage.vue'),
  },
  {
    path: '/animals',
    name: 'animal-list',
    component: () => import('@/pages/AnimalListPage.vue'),
  },
  {
    path: '/animals/new',
    name: 'animal-new',
    component: () => import('@/pages/AnimalFormPage.vue'),
  },
  {
    path: '/animals/:id',
    name: 'animal-detail',
    component: () => import('@/pages/AnimalDetailPage.vue'),
  },
  {
    path: '/adopt',
    name: 'adopt-list',
    component: () => import('@/pages/AdoptListPage.vue'),
  },
  {
    path: '/adopt/:id',
    name: 'adopt-detail',
    component: () => import('@/pages/AdoptDetailPage.vue'),
  },
  {
    path: '/adopt/:id/apply',
    name: 'adopt-apply',
    component: () => import('@/pages/ApplyPage.vue'),
  },
  {
    path: '/applications',
    name: 'application-list',
    component: () => import('@/pages/ApplicationListPage.vue'),
  },
  {
    path: '/reminders',
    name: 'reminders',
    component: () => import('@/pages/ReminderPage.vue'),
  },
  {
    path: '/share/:id',
    name: 'share-card',
    component: () => import('@/pages/ShareCardPage.vue'),
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/LoginPage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
