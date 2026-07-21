'use client'

import { useState } from 'react'
import { Send, AlertCircle, CheckCircle } from 'lucide-react'

export default function PredictionForm() {
  const [formData, setFormData] = useState({
    amount: '',
    merchant: '',
    category: 'shopping',
    hour: '12',
    day: '1',
    location: 'US'
  })
  const [prediction, setPrediction] = useState<{
    isFraud: boolean
    confidence: number
    reasons: string[]
  } | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    try {
      const token = localStorage.getItem('authToken')
      if (!token) {
        setError('Please login first')
        return
      }

      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: formData.amount,
          merchant: formData.merchant,
          category: formData.category,
          hour: parseInt(formData.hour),
          day: parseInt(formData.day),
          location: formData.location
        })
      })

      const data = await response.json()
      if (data.success) {
        setPrediction(data.prediction)
      } else {
        setError(data.message || 'Prediction failed')
      }
    } catch (err) {
      console.error('[v0] Prediction error:', err)
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-8">
        <h2 className="text-2xl font-bold text-foreground mb-6">Predict Transaction</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Transaction Amount ($)</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              step="0.01"
              placeholder="0.00"
              className="w-full bg-secondary border border-border text-foreground px-4 py-2 rounded focus:outline-none focus:border-primary"
              required
            />
          </div>

          {/* Merchant */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Merchant Name</label>
            <input
              type="text"
              name="merchant"
              value={formData.merchant}
              onChange={handleInputChange}
              placeholder="Enter merchant name"
              className="w-full bg-secondary border border-border text-foreground px-4 py-2 rounded focus:outline-none focus:border-primary"
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full bg-secondary border border-border text-foreground px-4 py-2 rounded focus:outline-none focus:border-primary"
            >
              <option value="shopping">Shopping</option>
              <option value="food">Food & Beverage</option>
              <option value="travel">Travel</option>
              <option value="transfer">Transfer</option>
              <option value="subscription">Subscription</option>
            </select>
          </div>

          {/* Hour */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Transaction Hour (24h)</label>
            <input
              type="number"
              name="hour"
              value={formData.hour}
              onChange={handleInputChange}
              min="0"
              max="23"
              className="w-full bg-secondary border border-border text-foreground px-4 py-2 rounded focus:outline-none focus:border-primary"
            />
          </div>

          {/* Day of Week */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Day of Week</label>
            <select
              name="day"
              value={formData.day}
              onChange={handleInputChange}
              className="w-full bg-secondary border border-border text-foreground px-4 py-2 rounded focus:outline-none focus:border-primary"
            >
              <option value="0">Monday</option>
              <option value="1">Tuesday</option>
              <option value="2">Wednesday</option>
              <option value="3">Thursday</option>
              <option value="4">Friday</option>
              <option value="5">Saturday</option>
              <option value="6">Sunday</option>
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Location</label>
            <select
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              className="w-full bg-secondary border border-border text-foreground px-4 py-2 rounded focus:outline-none focus:border-primary"
            >
              <option value="US">United States</option>
              <option value="UK">United Kingdom</option>
              <option value="CA">Canada</option>
              <option value="AU">Australia</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 bg-destructive/10 border border-destructive/30 rounded-lg p-3 text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          {loading ? 'Analyzing...' : 'Predict'}
        </button>
      </form>

      {/* Prediction Result */}
      {prediction && (
        <div className={`mt-8 p-8 rounded-lg border-2 ${
          prediction.isFraud 
            ? 'bg-destructive/10 border-destructive' 
            : 'bg-accent/10 border-accent'
        }`}>
          <div className="flex items-start gap-4">
            {prediction.isFraud ? (
              <AlertCircle className="w-8 h-8 text-destructive flex-shrink-0 mt-1" />
            ) : (
              <CheckCircle className="w-8 h-8 text-accent flex-shrink-0 mt-1" />
            )}
            <div className="flex-1">
              <h3 className={`text-xl font-bold mb-2 ${
                prediction.isFraud ? 'text-destructive' : 'text-accent'
              }`}>
                {prediction.isFraud ? 'Fraud Detected' : 'Transaction Legitimate'}
              </h3>
              <p className="text-foreground mb-4">
                {prediction.isFraud
                  ? 'This transaction has been flagged as potentially fraudulent and requires further investigation.'
                  : 'This transaction has been verified as legitimate and passes all security checks.'}
              </p>
              <div className="flex items-center gap-4 mb-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Confidence Level</p>
                  <div className="flex items-center gap-2">
                    <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${prediction.isFraud ? 'bg-destructive' : 'bg-accent'}`}
                        style={{ width: `${(prediction.confidence * 100).toFixed(1)}%` }}
                      />
                    </div>
                    <span className="font-mono font-bold">{(prediction.confidence * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
              {prediction.reasons && prediction.reasons.length > 0 && (
                <div className="mt-4 pt-4 border-t border-current/20">
                  <p className="text-sm font-medium mb-2">Detection Reasons:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {prediction.reasons.map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
