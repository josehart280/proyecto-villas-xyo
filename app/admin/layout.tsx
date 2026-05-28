import { AdminGuard } from "@/components/admin/admin-guard"
import { AdminSidebar } from "@/components/admin/admin-sidebar"

export const metadata = {
  title: "Admin — Villas Xyo",
  description: "Panel de administración interno para Villas Xyo",
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-background">
        <AdminSidebar />
        {/* Main content — pushed LEFT on desktop (sidebar is on right) */}
        <main className="lg:mr-[260px] min-h-screen">
          {children}
        </main>
      </div>
    </AdminGuard>
  )
}
