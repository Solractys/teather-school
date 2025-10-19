"use client"

import { useState, useEffect, useMemo } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/lib/auth-context"
import { useStudents, type PaymentStatus } from "@/lib/student-context"
import { Theater, LogOut, Search, Users, DollarSign, AlertCircle, Filter } from "lucide-react"
import { StudentTable } from "@/components/student-table"

export default function AdminDashboard() {
  const router = useRouter()
  const { user, logout, isLoading: authLoading } = useAuth()
  const { students } = useStudents()

  const [searchQuery, setSearchQuery] = useState("")
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | "all">("all")

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/")
    }
  }, [user, authLoading, router])

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch =
        student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.guardian?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.paymentMethod.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesPayment = paymentFilter === "all" || student.monthlyPaymentStatus === paymentFilter

      return matchesSearch && matchesPayment
    })
  }, [students, searchQuery, paymentFilter])

  const pendingPayments = useMemo(() => {
    return students.filter((s) => s.monthlyPaymentStatus === "pending" || s.monthlyPaymentStatus === "overdue")
  }, [students])

  const stats = useMemo(() => {
    const totalRevenue = students.reduce((sum, s) => sum + s.amountPaid, 0)
    const paidCount = students.filter((s) => s.monthlyPaymentStatus === "paid").length
    const pendingCount = students.filter((s) => s.monthlyPaymentStatus === "pending").length
    const overdueCount = students.filter((s) => s.monthlyPaymentStatus === "overdue").length

    return { totalRevenue, paidCount, pendingCount, overdueCount }
  }, [students])

  if (authLoading || !user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 border-r bg-card hidden lg:block">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary">
              <Theater className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Escola de Teatro</h1>
              <p className="text-xs text-muted-foreground">Portal Admin</p>
            </div>
          </div>

          <nav className="space-y-2">
            <Button variant="default" className="w-full justify-start">
              <Users className="w-4 h-4 mr-2" />
Dashboard
            </Button>
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t">
          <div className="mb-3">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
          </div>
          <Button variant="outline" size="sm" className="w-full bg-transparent" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2" />
Sair
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Header */}
        <header className="border-b bg-card sticky top-0 z-10">
          <div className="px-4 lg:px-8 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Dashboard do Administrador</h2>
              <p className="text-sm text-muted-foreground">Gerencie alunos e acompanhe pagamentos</p>
            </div>
            <Button variant="outline" size="sm" onClick={logout} className="lg:hidden bg-transparent">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </header>

        <main className="p-4 lg:p-8 space-y-6">
          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Alunos</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{students.length}</div>
                <p className="text-xs text-muted-foreground">Alunos matriculados</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">R$ {stats.totalRevenue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">Das matrículas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pagamentos Realizados</CardTitle>
                <div className="h-2 w-2 rounded-full bg-success" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.paidCount}</div>
                <p className="text-xs text-muted-foreground">Mês atual</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pendentes/Em Atraso</CardTitle>
                <AlertCircle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pendingCount + stats.overdueCount}</div>
                <p className="text-xs text-muted-foreground">Requer atenção</p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Payment Reminders */}
          {pendingPayments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="border-destructive/50">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                    <div>
                      <CardTitle>Lembretes de Pagamento</CardTitle>
                      <CardDescription>Alunos com pagamentos mensais pendentes ou em atraso</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pendingPayments.map((student) => (
                      <div key={student.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div>
                          <p className="font-medium">{student.fullName}</p>
                          <p className="text-sm text-muted-foreground">
                            {student.guardian && `Responsável: ${student.guardian}`}
                          </p>
                        </div>
                        <Badge variant={student.monthlyPaymentStatus === "overdue" ? "destructive" : "secondary"}>
                          {student.monthlyPaymentStatus}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Students Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Todos os Alunos</CardTitle>
                <CardDescription>Pesquisar e filtrar alunos matriculados</CardDescription>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Pesquisar por nome, responsável ou forma de pagamento..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Select
                      value={paymentFilter}
                      onValueChange={(value) => setPaymentFilter(value as PaymentStatus | "all")}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos os Pagamentos</SelectItem>
                        <SelectItem value="paid">Pago</SelectItem>
                        <SelectItem value="pending">Pendente</SelectItem>
                        <SelectItem value="overdue">Em Atraso</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <StudentTable students={filteredStudents} />
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    </div>
  )
}
