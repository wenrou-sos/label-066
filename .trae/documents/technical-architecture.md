## 1. 架构设计

```mermaid
graph TB
    subgraph 前端["前端层 - Vue3 + Naive UI"]
        A["公众端页面"]
        B["管理端页面"]
    end
    subgraph 后端["后端层 - Express + TypeScript"]
        C["API路由"]
        D["业务逻辑Service"]
        E["文件上传处理"]
    end
    subgraph 数据层["数据层"]
        F["MySQL数据库"]
        G["本地文件存储"]
    end
    A --> C
    B --> C
    C --> D
    D --> F
    D --> G
    E --> G
```

## 2. 技术说明

- 前端：Vue3 + Naive UI + Vue Router + Pinia + TypeScript
- 初始化工具：vite-init（vue-express-ts 模板）
- 后端：Express4 + TypeScript（ESM格式）
- 数据库：MySQL（mysql2驱动）
- 文件存储：本地文件系统（uploads目录）
- QR码生成：qrcode库

## 3. 路由定义

### 前端路由

| 路由 | 用途 |
|------|------|
| / | 首页数据看板 |
| /animals | 动物管理列表（工作人员） |
| /animals/new | 新增动物登记 |
| /animals/:id | 动物详情（含医疗记录、分享卡片） |
| /adopt | 公众领养浏览列表 |
| /adopt/:id | 公众查看动物详情 |
| /adopt/:id/apply | 提交领养申请 |
| /applications | 领养申请管理（工作人员） |
| /reminders | 疫苗与回访提醒列表 |
| /share/:id | 分享卡片页面（公开） |
| /login | 登录页面 |

### 后端API路由

| 路由 | 方法 | 用途 |
|------|------|------|
| /api/auth/login | POST | 工作人员登录 |
| /api/animals | GET | 获取动物列表（支持筛选） |
| /api/animals | POST | 新增动物 |
| /api/animals/:id | GET | 获取动物详情 |
| /api/animals/:id | PUT | 更新动物信息 |
| /api/animals/:id/photos | POST | 上传动物照片 |
| /api/animals/:id/photos/:photoId | DELETE | 删除照片 |
| /api/animals/overdue | GET | 获取超30天未领养动物 |
| /api/vaccinations | POST | 新增疫苗接种记录 |
| /api/vaccinations/:id | PUT | 更新接种记录 |
| /api/vaccinations/reminders | GET | 获取即将到期疫苗提醒 |
| /api/sterilizations | POST | 新增绝育记录 |
| /api/applications | GET | 获取领养申请列表 |
| /api/applications | POST | 提交领养申请 |
| /api/applications/:id/review | PUT | 审核领养申请 |
| /api/applications/:id/visit | POST | 安排回访 |
| /api/dashboard/stats | GET | 首页统计数据 |
| /api/upload | POST | 通用文件上传 |

## 4. API定义

### 通用响应格式

```typescript
interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}
```

### 动物相关类型

```typescript
interface Animal {
  id: number
  name: string
  species: "cat" | "dog"
  breed: string
  ageGroup: "young" | "adult" | "senior"
  gender: "male" | "female"
  healthStatus: "healthy" | "treatment" | "disabled"
  size: "small" | "medium" | "large"
  foundLocation: string
  foundDate: string
  description: string
  status: "sheltered" | "adopted" | "deceased"
  intakeDate: string
  photos: AnimalPhoto[]
  vaccinations: Vaccination[]
  sterilization: Sterilization | null
  isOverdue: boolean
  createdAt: string
  updatedAt: string
}

interface AnimalPhoto {
  id: number
  animalId: number
  url: string
  isMain: boolean
}

interface Vaccination {
  id: number
  animalId: number
  vaccineName: string
  vaccinateDate: string
  nextDueDate: string
  veterinarian: string
  notes: string
}

interface Sterilization {
  id: number
  animalId: number
  surgeryDate: string
  veterinarian: string
  notes: string
}
```

### 领养申请相关类型

```typescript
interface AdoptionApplication {
  id: number
  animalId: number
  animal: Animal
  applicantName: string
  applicantPhone: string
  applicantEmail: string
  housingType: "rent" | "own"
  hasBalcony: boolean
  balconySealed: boolean
  petExperience: string
  familyOpinion: string
  status: "pending" | "approved" | "rejected"
  reviewNote: string
  pickupDate: string | null
  followUpDate: string | null
  createdAt: string
  updatedAt: string
}
```

### 统计数据类型

```typescript
interface DashboardStats {
  totalSheltered: number
  monthlyAdopted: number
  pendingApplications: number
  overdueAnimals: number
  upcomingVaccinations: number
}
```

## 5. 服务端架构图

```mermaid
graph LR
    A["Controller层"] --> B["Service层"]
    B --> C["Repository层"]
    C --> D["MySQL数据库"]
    B --> E["本地文件系统"]
```

- Controller层：处理HTTP请求，参数校验，调用Service
- Service层：业务逻辑处理，含超期检测、提醒计算等
- Repository层：数据库CRUD操作，使用mysql2/promise

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "users" {
        int id PK
        varchar username
        varchar password
        varchar display_name
        varchar role
        datetime created_at
    }
    "animals" {
        int id PK
        varchar name
        enum species
        varchar breed
        enum age_group
        enum gender
        enum health_status
        enum size
        varchar found_location
        date found_date
        text description
        enum status
        date intake_date
        boolean is_overdue
        datetime created_at
        datetime updated_at
    }
    "animal_photos" {
        int id PK
        int animal_id FK
        varchar url
        boolean is_main
        datetime created_at
    }
    "vaccinations" {
        int id PK
        int animal_id FK
        varchar vaccine_name
        date vaccinate_date
        date next_due_date
        varchar veterinarian
        text notes
        datetime created_at
    }
    "sterilizations" {
        int id PK
        int animal_id FK
        date surgery_date
        varchar veterinarian
        text notes
        datetime created_at
    }
    "adoption_applications" {
        int id PK
        int animal_id FK
        varchar applicant_name
        varchar applicant_phone
        varchar applicant_email
        enum housing_type
        boolean has_balcony
        boolean balcony_sealed
        text pet_experience
        text family_opinion
        enum status
        text review_note
        date pickup_date
        date follow_up_date
        datetime created_at
        datetime updated_at
    }
    "animals" ||--o{ "animal_photos" : "has"
    "animals" ||--o{ "vaccinations" : "has"
    "animals" ||--o| "sterilizations" : "has"
    "animals" ||--o{ "adoption_applications" : "has"
```

### 6.2 数据定义语言

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE animals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  species ENUM('cat', 'dog') NOT NULL,
  breed VARCHAR(100) NOT NULL,
  age_group ENUM('young', 'adult', 'senior') NOT NULL,
  gender ENUM('male', 'female') NOT NULL,
  health_status ENUM('healthy', 'treatment', 'disabled') NOT NULL DEFAULT 'healthy',
  size ENUM('small', 'medium', 'large') NOT NULL DEFAULT 'medium',
  found_location VARCHAR(255) NOT NULL,
  found_date DATE NOT NULL,
  description TEXT,
  status ENUM('sheltered', 'adopted', 'deceased') NOT NULL DEFAULT 'sheltered',
  intake_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  is_overdue BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE animal_photos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  animal_id INT NOT NULL,
  url VARCHAR(500) NOT NULL,
  is_main BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE
);

CREATE TABLE vaccinations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  animal_id INT NOT NULL,
  vaccine_name VARCHAR(100) NOT NULL,
  vaccinate_date DATE NOT NULL,
  next_due_date DATE NOT NULL,
  veterinarian VARCHAR(100),
  notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE
);

CREATE TABLE sterilizations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  animal_id INT NOT NULL UNIQUE,
  surgery_date DATE NOT NULL,
  veterinarian VARCHAR(100),
  notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE
);

CREATE TABLE adoption_applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  animal_id INT NOT NULL,
  applicant_name VARCHAR(100) NOT NULL,
  applicant_phone VARCHAR(20) NOT NULL,
  applicant_email VARCHAR(100),
  housing_type ENUM('rent', 'own') NOT NULL,
  has_balcony BOOLEAN NOT NULL DEFAULT FALSE,
  balcony_sealed BOOLEAN NOT NULL DEFAULT FALSE,
  pet_experience TEXT,
  family_opinion TEXT,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  review_note TEXT,
  pickup_date DATE,
  follow_up_date DATE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE
);

CREATE INDEX idx_animals_status ON animals(status);
CREATE INDEX idx_animals_species ON animals(species);
CREATE INDEX idx_animals_is_overdue ON animals(is_overdue);
CREATE INDEX idx_vaccinations_next_due ON vaccinations(next_due_date);
CREATE INDEX idx_applications_status ON adoption_applications(status);
CREATE INDEX idx_applications_animal_id ON adoption_applications(animal_id);

INSERT INTO users (username, password, display_name, role) VALUES ('admin', 'admin123', '管理员', 'admin');
```
