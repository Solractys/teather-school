"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/lib/auth-context"
import { useStudents, type PaymentMethod, type PaymentStatus } from "@/lib/student-context"
import { useToast } from "@/hooks/use-toast"
import { Theater, LogOut, UserPlus, Calendar, MapPin, CreditCard, DollarSign } from "lucide-react"

export default function EnrollmentPage() {
  const router = useRouter()
  const { user, logout, isLoading: authLoading } = useAuth()
  const { addStudent } = useStudents()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    fullName: "",
    dateOfBirth: "",
    guardian: "",
    address: "",
    paymentMethod: "" as PaymentMethod,
    amountPaid: "",
    monthlyPaymentStatus: "paid" as PaymentStatus,
  })

  const [isUnder18, setIsUnder18] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "staff")) {
      router.push("/")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (formData.dateOfBirth) {
      const birthDate = new Date(formData.dateOfBirth)
      const today = new Date()
      const age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()

      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        setIsUnder18(age - 1 < 18)
      } else {
        setIsUnder18(age < 18)
      }
    }
  }, [formData.dateOfBirth])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    if (isUnder18 && !formData.guardian) {
      toast({
        title: "Responsável Obrigatório",
        description: "Alunos menores de 18 anos devem ter um responsável cadastrado.",
        variant: "destructive",
      })
      setIsSubmitting(false)
      return
    }

    try {
      addStudent({
        fullName: formData.fullName,
        dateOfBirth: formData.dateOfBirth,
        guardian: isUnder18 ? formData.guardian : undefined,
        address: formData.address,
        paymentMethod: formData.paymentMethod,
        amountPaid: Number.parseFloat(formData.amountPaid),
        monthlyPaymentStatus: formData.monthlyPaymentStatus,
        lastPaymentDate: new Date().toISOString().split("T")[0],
      })

      toast({
        title: "Matrícula Realizada",
        description: `${formData.fullName} foi matriculado com sucesso.`,
      })

      // Reset form
      setFormData({
        fullName: "",
        dateOfBirth: "",
        guardian: "",
        address: "",
        paymentMethod: "" as PaymentMethod,
        amountPaid: "",
        monthlyPaymentStatus: "paid",
      })
    } catch (error) {
      toast({
        title: "Falha na Matrícula",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive",
      })
    }

    setIsSubmitting(false)
  }

  if (authLoading || !user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary">
              <Theater className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Escola de Teatro</h1>
              <p className="text-sm text-muted-foreground">Matrícula de Aluno</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
            </div>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Card className="border-2">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                  <UserPlus className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Nova Matrícula de Aluno</CardTitle>
                  <CardDescription>Registrar um novo aluno para o programa de teatro</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">Informações Pessoais</h3>

                  <div className="space-y-2">
                    <Label htmlFor="fullName">Nome Completo *</Label>
                    <Input
                      id="fullName"
                      placeholder="Digite o nome completo do aluno"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Data de Nascimento *</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="dateOfBirth"
                        type="date"
                        className="pl-10"
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  {isUnder18 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="space-y-2"
                    >
                      <Label htmlFor="guardian">Nome do Responsável *</Label>
                      <Input
                        id="guardian"
                        placeholder="Digite o nome completo do responsável"
                        value={formData.guardian}
                        onChange={(e) => setFormData({ ...formData, guardian: e.target.value })}
                        required={isUnder18}
                      />
                      <p className="text-xs text-muted-foreground">Obrigatório para alunos menores de 18 anos</p>
                    </motion.div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="address">Endereço Residencial *</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="address"
                        placeholder="Digite o endereço completo"
                        className="pl-10"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Information */}
                <div className="space-y-4 pt-4 border-t">
                  <h3 className="text-lg font-semibold flex items-center gap-2">Informações de Pagamento</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="paymentMethod">Forma de Pagamento *</Label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-3 h-4 w-4 text-muted-foreground z-10" />
                        <Select
                          value={formData.paymentMethod}
                          onValueChange={(value) => setFormData({ ...formData, paymentMethod: value as PaymentMethod })}
                          required
                        >
                          <SelectTrigger className="pl-10">
                            <SelectValue placeholder="Selecione o método" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pix">Pix</SelectItem>
                            <SelectItem value="card">Cartão de Crédito/Débito</SelectItem>
                            <SelectItem value="cash">Dinheiro</SelectItem>
                            <SelectItem value="bank_transfer">Transferência Bancária</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="amountPaid">Valor Pago *</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="amountPaid"
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          className="pl-10"
                          value={formData.amountPaid}
                          onChange={(e) => setFormData({ ...formData, amountPaid: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentStatus">Status do Pagamento Mensal *</Label>
                    <Select
                      value={formData.monthlyPaymentStatus}
                      onValueChange={(value) =>
                        setFormData({ ...formData, monthlyPaymentStatus: value as PaymentStatus })
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="paid">Pago</SelectItem>
                        <SelectItem value="pending">Pendente</SelectItem>
                        <SelectItem value="overdue">Em Atraso</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Salvando..." : "Salvar Matrícula"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
