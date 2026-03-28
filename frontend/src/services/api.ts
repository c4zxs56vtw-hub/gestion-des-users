import axios from 'axios'
import type { AxiosInstance, AxiosResponse } from 'axios'

const TOKEN_KEY = 'token'
const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

export type ApiSuccess<T> = { success: true } & T

export type LoginResponse = ApiSuccess<{
  message: string
  user: unknown
  token: string
}>

export type LogoutResponse = ApiSuccess<{ message: string }>

export type User = {
  id: number
  name: string
  email: string
  role?: 'admin' | 'user' | string | null
}

export type UsersIndexResponse = ApiSuccess<{ data: User[] }>
export type UserShowResponse = ApiSuccess<{ data: User }>
export type UserMutationResponse = ApiSuccess<{ message: string; data: User }>
export type UserDeleteResponse = ApiSuccess<{ message: string }>

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

class ApiService {
  private api: AxiosInstance

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: { 'Content-Type': 'application/json' },
    })

    this.api.interceptors.request.use((config) => {
      const token = getToken()
      if (token) {
        const headers = (config.headers ?? {}) as unknown as Record<string, string>
        headers.Authorization = `Bearer ${token}`
        config.headers = headers as unknown as typeof config.headers
      }
      return config
    })

    this.api.interceptors.response.use(
      (res) => res,
      (error) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          setToken(null)
        }
        return Promise.reject(error)
      },
    )
  }

  isAuthenticated() {
    return getToken() !== null
  }

  // AUTH
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.api.post<LoginResponse, AxiosResponse<LoginResponse>>(
      '/login',
      { email, password },
    )
    if (response.data?.token) setToken(response.data.token)
    return response.data
  }

  async logout(): Promise<LogoutResponse> {
    try {
      const response = await this.api.post<LogoutResponse, AxiosResponse<LogoutResponse>>(
        '/logout',
      )
      setToken(null)
      return response.data
    } catch (e: unknown) {
      // même si l’API échoue, on supprime le token local pour sortir l’utilisateur
      setToken(null)
      throw e
    }
  }

  // USERS CRUD
  async getUsers(): Promise<UsersIndexResponse> {
    const response = await this.api.get<UsersIndexResponse, AxiosResponse<UsersIndexResponse>>(
      '/users',
    )
    return response.data
  }

  async getUser(id: number): Promise<UserShowResponse> {
    const response = await this.api.get<UserShowResponse, AxiosResponse<UserShowResponse>>(
      `/users/${id}`,
    )
    return response.data
  }

  async createUser(data: {
    name: string
    email: string
    password: string
    role?: 'admin' | 'user'
  }): Promise<UserMutationResponse> {
    const response = await this.api.post<UserMutationResponse, AxiosResponse<UserMutationResponse>>(
      '/users',
      data,
    )
    return response.data
  }

  async updateUser(
    id: number,
    data: Partial<{
      name: string
      email: string
      password: string
      role: 'admin' | 'user'
    }>,
  ): Promise<UserMutationResponse> {
    const response = await this.api.put<UserMutationResponse, AxiosResponse<UserMutationResponse>>(
      `/users/${id}`,
      data,
    )
    return response.data
  }

  async deleteUser(id: number): Promise<UserDeleteResponse> {
    const response = await this.api.delete<UserDeleteResponse, AxiosResponse<UserDeleteResponse>>(
      `/users/${id}`,
    )
    return response.data
  }
}

export default new ApiService()

