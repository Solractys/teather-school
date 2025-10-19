import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "@/components/ui/toaster"
import { AuthProvider } from "@/lib/auth-context"
import { StudentProvider } from "@/lib/student-context"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Gestão da Escola de Teatro",
  description: "Plataforma de Gestão de Alunos da Escola de Teatro",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} font-sans antialiased`}>
        <AuthProvider>
          <StudentProvider>
            {children}
            <Toaster />
          </StudentProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
