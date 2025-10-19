"use client"

import type { Student } from "@/lib/student-context"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface StudentTableProps {
  students: Student[]
}

export function StudentTable({ students }: StudentTableProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      pix: "Pix",
      card: "Cartão",
      cash: "Dinheiro",
      bank_transfer: "Transferência",
    }
    return labels[method] || method
  }

  const getPaymentStatusVariant = (status: string) => {
    switch (status) {
      case "paid":
        return "default"
      case "pending":
        return "secondary"
      case "overdue":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getPaymentStatusLabel = (status: string) => {
    switch (status) {
      case "paid":
        return "Pago"
      case "pending":
        return "Pendente"
      case "overdue":
        return "Em Atraso"
      default:
        return status
    }
  }

  if (students.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Nenhum aluno encontrado</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Data de Nascimento</TableHead>
            <TableHead>Responsável</TableHead>
            <TableHead>Forma de Pagamento</TableHead>
            <TableHead className="text-right">Valor</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student) => (
            <TableRow key={student.id}>
              <TableCell className="font-medium">{student.fullName}</TableCell>
              <TableCell className="text-muted-foreground">{formatDate(student.dateOfBirth)}</TableCell>
              <TableCell className="text-muted-foreground">{student.guardian || "—"}</TableCell>
              <TableCell>
                <Badge variant="outline">{getPaymentMethodLabel(student.paymentMethod)}</Badge>
              </TableCell>
              <TableCell className="text-right font-medium">R$ {student.amountPaid.toFixed(2)}</TableCell>
              <TableCell>
                <Badge variant={getPaymentStatusVariant(student.monthlyPaymentStatus)}>
                  {getPaymentStatusLabel(student.monthlyPaymentStatus)}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
