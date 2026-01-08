// Enums
export type Role = 'ADMIN' | 'USER'
export type TaskStatus = 'PLANNED' | 'COMPLETED'

// User
export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  role: Role
  active: boolean
}

export interface UserFormData {
  email: string
  password?: string
  firstName: string
  lastName: string
  role: Role
  active?: boolean
}

// Client
export interface Client {
  id: number
  name: string
  code: string
  active: boolean
}

export interface ClientFormData {
  name: string
  code: string
  active?: boolean
}

// Project
export interface Project {
  id: number
  clientId: number
  clientName: string
  name: string
  code: string
  active: boolean
  startDate?: string
  endDate?: string
}

export interface ProjectFormData {
  clientId: number
  name: string
  code: string
  active?: boolean
  startDate?: string
  endDate?: string
}

// TaskType
export interface TaskType {
  id: number
  name: string
  description?: string
  color?: string
  active: boolean
}

// Task
export interface Task {
  id: number
  userId: number
  userName: string
  clientId: number
  clientName: string
  projectId: number
  projectName: string
  taskTypeId: number
  taskTypeName: string
  taskTypeColor?: string
  date: string
  hours: number
  description?: string
  status: TaskStatus
}

export interface TaskFormData {
  userId: number
  clientId: number
  projectId: number
  taskTypeId: number
  date: string
  hours: number
  description?: string
  status: TaskStatus
}

// Auth
export interface AuthRequest {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  type: string
  userId: number
  email: string
  fullName: string
  role: Role
}

// KPIs
export interface HoursByCategory {
  id: number
  name: string
  hours: number
  percentage: number
}

export interface PlanningCompliance {
  plannedHours: number
  executedHours: number
  hoursCompliancePercentage: number
  plannedTasksCount: number
  executedTasksCount: number
  tasksCompliancePercentage: number
}

export interface KPIResponse {
  userId: number
  userName: string
  year: number
  month: number
  totalHours: number
  plannedHours: number
  completedHours: number
  hoursByTaskType: HoursByCategory[]
  hoursByClient: HoursByCategory[]
  hoursByProject: HoursByCategory[]
  meetingsPercentage: number
  developmentPercentage: number
  planningCompliance: PlanningCompliance
}

// API Error
export interface ApiError {
  status: number
  message: string
  timestamp: string
  errors?: Record<string, string>
}
