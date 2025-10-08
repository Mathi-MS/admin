"use client"

import { useCallback, useEffect, useState } from "react"

type AuthState = {
  isLoggedIn: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

export function useAuth(): AuthState {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const stored = typeof window !== "undefined" && window.localStorage.getItem("isLoggedIn") === "true"
    setIsLoggedIn(stored)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    // simple client-side check per spec
    if (email === "admin@gmail.com" && password === "admin123") {
      window.localStorage.setItem("isLoggedIn", "true")
      setIsLoggedIn(true)
      return { success: true }
    }
    return { success: false, error: "Invalid credentials" }
  }, [])

  const logout = useCallback(() => {
    window.localStorage.removeItem("isLoggedIn")
    setIsLoggedIn(false)
  }, [])

  return { isLoggedIn, login, logout }
}
