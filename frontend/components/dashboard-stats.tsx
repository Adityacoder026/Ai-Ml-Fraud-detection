'use client'

import { AlertTriangle, TrendingUp, CheckCircle, BarChart3 } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function DashboardStats() {
  const [stats, setStats] = useState([
    {
      title: 'Total Transactions',
      value: '0',
      change: '-',
      icon: BarChart3,
      color: 'text-primary',
      bgColor: 'bg-blue-500/10'
    },
    {
      title: 'Fraud Detected',
      value: '0',
      change: '-',
      icon: AlertTriangle,
      color: 'text-destructive',
      bgColor: 'bg-red-500/10'
    },
    {
      title: 'Legitimate',
      value: '0',
      change: '-',
      icon: CheckCircle,
      color: 'text-accent',
      bgColor: 'bg-green-500/10'
    },
    {
      title: 'Model Accuracy',
      value: '0%',
      change: '-',
      icon: TrendingUp,
      color: 'text-primary',
      bgColor: 'bg-blue-500/10'
    }
  ])

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('authToken')
        if (!token) return

        const response = await fetch('/api/stats', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        const data = await response.json()
        if (data.success && data.stats) {
          setStats([
            {
              title: 'Total Transactions',
              value: data.stats.totalTransactions.toString(),
              change: '-',
              icon: BarChart3,
              color: 'text-primary',
              bgColor: 'bg-blue-500/10'
            },
            {
              title: 'Fraud Detected',
              value: data.stats.fraudDetected.toString(),
              change: '-',
              icon: AlertTriangle,
              color: 'text-destructive',
              bgColor: 'bg-red-500/10'
            },
            {
              title: 'Legitimate',
              value: data.stats.legitimate.toString(),
              change: '-',
              icon: CheckCircle,
              color: 'text-accent',
              bgColor: 'bg-green-500/10'
            },
            {
              title: 'Model Accuracy',
              value: `${data.stats.modelAccuracy}%`,
              change: '-',
              icon: TrendingUp,
              color: 'text-primary',
              bgColor: 'bg-blue-500/10'
            }
          ])
        }
      } catch (error) {
        console.error('[v0] Fetch stats error:', error)
      }
    }

    fetchStats()
  }, [])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <div key={index} className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-colors">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-2">{stat.title}</p>
                <h3 className="text-2xl font-bold text-foreground mb-2">{stat.value}</h3>
                <p className={`text-sm font-medium ${stat.color}`}>{stat.change}</p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <Icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
