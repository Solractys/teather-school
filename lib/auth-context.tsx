"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"

export type UserRole = "admin" | "staff"

export interface User {
  id: string
  email: string
  role: UserRole
  name: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock users for authentication
const mockUsers: User[] = [
  { id: "1", email: "admin@teatro.com", role: "admin", name: "Usuário Admin" },
  { id: "2", email: "funcionario@teatro.com", role: "staff", name: "Funcionário" },
]

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem("theater_user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock authentication - in production, this would call an API
    const foundUser = mockUsers.find((u) => u.email === email)

    if (foundUser && password === "senha") {
      setUser(foundUser)
      localStorage.setItem("theater_user", JSON.stringify(foundUser))

      // Redirect based on role
      if (foundUser.role === "admin") {
        router.push("/admin/dashboard")
      } else {
        router.push("/staff/enrollment")
      }

      return true
    }

    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("theater_user")
    router.push("/")
  }

  return <AuthContext.Provider value={{ user, login, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
