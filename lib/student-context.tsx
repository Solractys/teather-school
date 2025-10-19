"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export type PaymentMethod = "pix" | "card" | "cash" | "bank_transfer"
export type PaymentStatus = "paid" | "pending" | "overdue"

export interface Student {
  id: string
  fullName: string
  dateOfBirth: string
  guardian?: string
  address: string
  paymentMethod: PaymentMethod
  amountPaid: number
  enrollmentDate: string
  monthlyPaymentStatus: PaymentStatus
  lastPaymentDate?: string
}

interface StudentContextType {
  students: Student[]
  addStudent: (student: Omit<Student, "id" | "enrollmentDate">) => void
  updateStudent: (id: string, updates: Partial<Student>) => void
  deleteStudent: (id: string) => void
}

const StudentContext = createContext<StudentContextType | undefined>(undefined)

// Mock initial students
const mockStudents: Student[] = [
  {
    id: "1",
    fullName: "Ana Silva",
    dateOfBirth: "2005-03-15",
    guardian: "Maria Silva",
    address: "Rua das Flores, 123, São Paulo, SP 01234-567",
    paymentMethod: "card",
    amountPaid: 500,
    enrollmentDate: "2024-01-15",
    monthlyPaymentStatus: "paid",
    lastPaymentDate: "2025-10-01",
  },
  {
    id: "2",
    fullName: "Pedro Santos",
    dateOfBirth: "2008-07-22",
    guardian: "João Santos",
    address: "Av. Paulista, 456, São Paulo, SP 01310-100",
    paymentMethod: "pix",
    amountPaid: 450,
    enrollmentDate: "2024-02-20",
    monthlyPaymentStatus: "pending",
    lastPaymentDate: "2025-09-01",
  },
  {
    id: "3",
    fullName: "Sofia Oliveira",
    dateOfBirth: "1998-11-08",
    address: "Rua Augusta, 789, São Paulo, SP 01305-000",
    paymentMethod: "bank_transfer",
    amountPaid: 600,
    enrollmentDate: "2024-01-10",
    monthlyPaymentStatus: "paid",
    lastPaymentDate: "2025-10-05",
  },
  {
    id: "4",
    fullName: "Lucas Costa",
    dateOfBirth: "2006-05-30",
    guardian: "Carlos Costa",
    address: "Rua Oscar Freire, 321, São Paulo, SP 01426-001",
    paymentMethod: "cash",
    amountPaid: 500,
    enrollmentDate: "2024-03-01",
    monthlyPaymentStatus: "overdue",
    lastPaymentDate: "2025-08-15",
  },
  {
    id: "5",
    fullName: "Isabella Fernandes",
    dateOfBirth: "2007-09-12",
    guardian: "Maria Fernandes",
    address: "Av. Faria Lima, 654, São Paulo, SP 04538-132",
    paymentMethod: "card",
    amountPaid: 550,
    enrollmentDate: "2024-02-15",
    monthlyPaymentStatus: "pending",
    lastPaymentDate: "2025-09-20",
  },
]

export function StudentProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<Student[]>([])

  useEffect(() => {
    // Load students from localStorage or use mock data
    const storedStudents = localStorage.getItem("theater_students")
    if (storedStudents) {
      setStudents(JSON.parse(storedStudents))
    } else {
      setStudents(mockStudents)
      localStorage.setItem("theater_students", JSON.stringify(mockStudents))
    }
  }, [])

  const addStudent = (studentData: Omit<Student, "id" | "enrollmentDate">) => {
    const newStudent: Student = {
      ...studentData,
      id: Date.now().toString(),
      enrollmentDate: new Date().toISOString().split("T")[0],
    }

    const updatedStudents = [...students, newStudent]
    setStudents(updatedStudents)
    localStorage.setItem("theater_students", JSON.stringify(updatedStudents))
  }

  const updateStudent = (id: string, updates: Partial<Student>) => {
    const updatedStudents = students.map((student) => (student.id === id ? { ...student, ...updates } : student))
    setStudents(updatedStudents)
    localStorage.setItem("theater_students", JSON.stringify(updatedStudents))
  }

  const deleteStudent = (id: string) => {
    const updatedStudents = students.filter((student) => student.id !== id)
    setStudents(updatedStudents)
    localStorage.setItem("theater_students", JSON.stringify(updatedStudents))
  }

  return (
    <StudentContext.Provider value={{ students, addStudent, updateStudent, deleteStudent }}>
      {children}
    </StudentContext.Provider>
  )
}

export function useStudents() {
  const context = useContext(StudentContext)
  if (context === undefined) {
    throw new Error("useStudents must be used within a StudentProvider")
  }
  return context
}
