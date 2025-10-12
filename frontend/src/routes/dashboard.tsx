import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

export const Route = createFileRoute('/dashboard')({
  component: DashboardComponent,
})

function DashboardComponent() {
  const [stats] = useState([
    { label: 'Total Users', value: '1,234', change: '+12%', color: 'text-green-400' },
    { label: 'Active Sessions', value: '456', change: '+8%', color: 'text-blue-400' },
    { label: 'Revenue', value: '$12,345', change: '+23%', color: 'text-purple-400' },
    { label: 'Conversion Rate', value: '3.2%', change: '-2%', color: 'text-red-400' },
  ])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-gray-900 to-gray-800 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold mb-8 text-blue-300">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 shadow-2xl border border-blue-500/20 hover:border-blue-500/50 transition-all duration-300"
            >
              <h3 className="text-gray-400 text-sm font-medium mb-2">{stat.label}</h3>
              <div className="flex items-baseline justify-between">
                <p className="text-3xl font-bold text-white">{stat.value}</p>
                <span className={`text-sm font-semibold ${stat.color}`}>{stat.change}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 shadow-2xl border border-blue-500/20">
            <h2 className="text-2xl font-bold mb-4 text-blue-300">Recent Activity</h2>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <div>
                    <p className="font-medium">User action #{item}</p>
                    <p className="text-sm text-gray-400">{item} minutes ago</p>
                  </div>
                  <div className="h-2 w-2 bg-green-400 rounded-full"></div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 shadow-2xl border border-blue-500/20">
            <h2 className="text-2xl font-bold mb-4 text-blue-300">Quick Actions</h2>
            <div className="space-y-3">
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200">
                Create New Project
              </button>
              <button className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200">
                Invite Team Member
              </button>
              <button className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200">
                Generate Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
