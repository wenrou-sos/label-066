export interface Animal {
  id: number
  name: string
  species: 'cat' | 'dog'
  breed: string
  ageGroup: 'young' | 'adult' | 'senior'
  gender: 'male' | 'female'
  healthStatus: 'healthy' | 'treatment' | 'disabled'
  size: 'small' | 'medium' | 'large'
  foundLocation: string
  foundDate: string
  description: string
  status: 'sheltered' | 'adopted' | 'deceased'
  intakeDate: string
  isOverdue: boolean
  photos: AnimalPhoto[]
  vaccinations: Vaccination[]
  sterilization: Sterilization | null
  createdAt: string
  updatedAt: string
}

export interface AnimalPhoto {
  id: number
  animalId: number
  url: string
  isMain: boolean
}

export interface Vaccination {
  id: number
  animalId: number
  vaccineName: string
  vaccinateDate: string
  nextDueDate: string
  veterinarian: string
  notes: string
}

export interface Sterilization {
  id: number
  animalId: number
  surgeryDate: string
  veterinarian: string
  notes: string
}

export interface AdoptionApplication {
  id: number
  animalId: number
  animal?: Animal
  applicantName: string
  applicantPhone: string
  applicantEmail: string
  housingType: 'rent' | 'own'
  hasBalcony: boolean
  balconySealed: boolean
  petExperience: string
  familyOpinion: string
  status: 'pending' | 'approved' | 'rejected'
  reviewNote: string
  pickupDate: string | null
  followUpDate: string | null
  createdAt: string
  updatedAt: string
}

export interface DashboardStats {
  totalSheltered: number
  monthlyAdopted: number
  pendingApplications: number
  overdueAnimals: number
  upcomingVaccinations: number
}

export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface PaginatedData<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface AnimalFilter {
  species?: string
  breed?: string
  ageGroup?: string
  gender?: string
  size?: string
  healthStatus?: string
  status?: string
  isOverdue?: boolean
  page?: number
  pageSize?: number
  keyword?: string
}

export interface User {
  id: number
  username: string
  displayName: string
  role: 'admin' | 'staff'
}

export const SPECIES_OPTIONS = [
  { label: '猫咪', value: 'cat' },
  { label: '狗狗', value: 'dog' },
]

export const AGE_GROUP_OPTIONS = [
  { label: '幼年', value: 'young' },
  { label: '成年', value: 'adult' },
  { label: '老年', value: 'senior' },
]

export const GENDER_OPTIONS = [
  { label: '公', value: 'male' },
  { label: '母', value: 'female' },
]

export const HEALTH_STATUS_OPTIONS = [
  { label: '健康', value: 'healthy' },
  { label: '需治疗', value: 'treatment' },
  { label: '残疾', value: 'disabled' },
]

export const SIZE_OPTIONS = [
  { label: '小型', value: 'small' },
  { label: '中型', value: 'medium' },
  { label: '大型', value: 'large' },
]

export const ANIMAL_STATUS_OPTIONS = [
  { label: '收容中', value: 'sheltered' },
  { label: '已领养', value: 'adopted' },
  { label: '已去世', value: 'deceased' },
]

export const HOUSING_TYPE_OPTIONS = [
  { label: '租房', value: 'rent' },
  { label: '自有住房', value: 'own' },
]

export const APPLICATION_STATUS_OPTIONS = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
]
