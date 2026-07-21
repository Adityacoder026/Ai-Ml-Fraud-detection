'use client'

import { AlertCircle, CheckCircle } from 'lucide-react'
import { useState, useEffect } from 'react'

interface Transaction {
  id: string
  amount: number
  merchant: string
  category: string
  createdAt: string
  isFraud: boolean
  confidence: number
}

interface TransactionTableProps {
  limit?: number
}

export default function TransactionTable({ limit }: TransactionTableProps) {
  const [sortBy, setSortBy] = useState('timestamp')
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const token = localStorage.getItem('authToken')
        if (!token) return

        const response = await fetch('/api/transactions', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        const data = await response.json()
        if (data.success && data.transactions) {
          const sorted = data.transactions.sort((a: Transaction, b: Transaction) => {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          })
          setTransactions(sorted)
        }
      } catch (error) {
        console.error('[v0] Fetch transactions error:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchTransactions()
  }, [])
  
  const displayTransactions = limit 
    ? transactions.slice(0, limit)
    : transactions

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Recent Transactions</h2>
        <select 
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-secondary border border-border text-foreground text-sm rounded px-3 py-2"
        >
          <option value="timestamp">Latest First</option>
          <option value="amount">Amount</option>
          <option value="status">Status</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="px-6 py-3 text-left font-medium text-muted-foreground">Transaction ID</th>
              <th className="px-6 py-3 text-left font-medium text-muted-foreground">Merchant</th>
              <th className="px-6 py-3 text-left font-medium text-muted-foreground">Amount</th>
              <th className="px-6 py-3 text-left font-medium text-muted-foreground">Category</th>
              <th className="px-6 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-6 py-3 text-left font-medium text-muted-foreground">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {displayTransactions.map((txn) => (
              <tr key={txn.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                <td className="px-6 py-4 font-mono text-xs text-primary">{txn.id}</td>
                <td className="px-6 py-4 text-foreground">{txn.merchant}</td>
                <td className="px-6 py-4 font-semibold text-foreground">${txn.amount.toFixed(2)}</td>
                <td className="px-6 py-4 text-muted-foreground">{txn.category}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {!txn.isFraud ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-accent" />
                        <span className="text-accent font-medium">Legitimate</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-destructive" />
                        <span className="text-destructive font-medium">Fraud</span>
                      </>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-2 bg-secondary rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-accent"
                        style={{ width: `${(txn.confidence * 100).toFixed(1)}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">{(txn.confidence * 100).toFixed(1)}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
