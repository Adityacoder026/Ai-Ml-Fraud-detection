import { Shield, Settings, LogOut, User } from 'lucide-react'

interface DashboardHeaderProps {
  onLogout: () => void
}

export default function DashboardHeader({ onLogout }: DashboardHeaderProps) {
  const userEmail = typeof window !== 'undefined' ? localStorage.getItem('userEmail') : null

  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">FraudGuard</h1>
              <p className="text-sm text-muted-foreground">AI-Powered Security System</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {userEmail && (
              <div className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-lg">
                <User className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground truncate max-w-[150px]">{userEmail}</span>
              </div>
            )}
            <button className="p-2 hover:bg-secondary rounded-lg transition-colors">
              <Settings className="w-5 h-5 text-muted-foreground" />
            </button>
            <button
              onClick={onLogout}
              className="p-2 hover:bg-destructive/20 rounded-lg transition-colors group"
              title="Logout"
            >
              <LogOut className="w-5 h-5 text-muted-foreground group-hover:text-destructive" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
