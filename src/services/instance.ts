import axios from "axios"
import type { AxiosError } from "axios"
import env from "@/config/env"
import type { IAsyncStateError } from "@/types/store.types"

const normalizeError = (error: AxiosError): IAsyncStateError => {
  const data = error.response?.data as { message?: string } | undefined
  return {
    message: data?.message ?? error.message ?? "An unexpected error occurred",
    statusCode: error.response?.status ?? 0,
  }
}

const instance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
})

instance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => Promise.reject(normalizeError(error)),
)

export default instance
