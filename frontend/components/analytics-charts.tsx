'use client'

import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function AnalyticsCharts() {
  const fraudTrendData = [
    { date: 'Jan 1', legitimate: 450, fraud: 42 },
    { date: 'Jan 2', legitimate: 480, fraud: 38 },
    { date: 'Jan 3', legitimate: 520, fraud: 58 },
    { date: 'Jan 4', legitimate: 510, fraud: 45 },
    { date: 'Jan 5', legitimate: 580, fraud: 62 },
    { date: 'Jan 6', legitimate: 610, fraud: 75 },
    { date: 'Jan 7', legitimate: 550, fraud: 51 }
  ]

  const categoryData = [
    { name: 'Shopping', value: 4200, fraudCount: 125 },
    { name: 'Food', value: 2100, fraudCount: 42 },
    { name: 'Travel', value: 1800, fraudCount: 58 },
    { name: 'Transfer', value: 2500, fraudCount: 380 },
    { name: 'Subscription', value: 1400, fraudCount: 12 }
  ]

  const accuracyData = [
    { model: 'Logistic\nRegression', accuracy: 89.2 },
    { model: 'Random\nForest', accuracy: 94.2 },
    { model: 'Gradient\nBoosting', accuracy: 91.5 },
    { model: 'Neural\nNetwork', accuracy: 92.8 }
  ]

  const fraudDistribution = [
    { name: 'Legitimate', value: 12000, color: '#10b981' },
    { name: 'Fraud', value: 847, color: '#ef4444' }
  ]

  return (
    <div className="space-y-8">
      {/* Fraud Trend Line Chart */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Fraud Trend (7 Days)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={fraudTrendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="date" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#151d3b', border: '1px solid #1e293b', borderRadius: '8px' }}
              labelStyle={{ color: '#e4e8f0' }}
            />
            <Legend />
            <Line type="monotone" dataKey="legitimate" stroke="#10b981" strokeWidth={2} name="Legitimate" />
            <Line type="monotone" dataKey="fraud" stroke="#ef4444" strokeWidth={2} name="Fraud" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Model Accuracy Comparison */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Model Accuracy Comparison (%)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={accuracyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="model" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" domain={[80, 100]} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#151d3b', border: '1px solid #1e293b', borderRadius: '8px' }}
              labelStyle={{ color: '#e4e8f0' }}
            />
            <Bar dataKey="accuracy" fill="#3b82f6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transactions by Category */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Transactions by Category</h3>
          <div className="space-y-3">
            {categoryData.map((cat, idx) => (
              <div key={idx}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-foreground">{cat.name}</span>
                  <span className="text-sm font-semibold text-primary">{cat.value.toLocaleString()}</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-primary to-accent"
                    style={{ width: `${(cat.value / 4200) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fraud Distribution Pie */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Overall Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={fraudDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {fraudDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#151d3b', border: '1px solid #1e293b', borderRadius: '8px' }}
                labelStyle={{ color: '#e4e8f0' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-4">
            {fraudDistribution.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-foreground">
                  {item.name}: {item.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fraud by Category */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Fraud Count by Category</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#151d3b', border: '1px solid #1e293b', borderRadius: '8px' }}
              labelStyle={{ color: '#e4e8f0' }}
            />
            <Bar dataKey="fraudCount" fill="#ef4444" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
