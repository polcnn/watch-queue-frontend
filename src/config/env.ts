const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api",
  isProduction: process.env.NODE_ENV === "production",
}

export default env
