import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { MapContainer, TileLayer, HeatLayer } from 'react-leaflet'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'
import { TrendingUp, Map, BarChart3, PieChart as PieChartIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import { analyticsAPI } from '../services/api'

const Analytics = () => {
  const { t } = useTranslation()
  const [heatmapData, setHeatmapData] = useState([])
  const [trends, setTrends] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('heatmap')

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const [heatmapRes, trendsRes, statsRes] = await Promise.all([
        analyticsAPI.getHeatmap(),
        analyticsAPI.getTrends({ period: '6months' }),
        analyticsAPI.getStats(),
      ])
      setHeatmapData(heatmapRes.data.data || [])
      setTrends(trendsRes.data.data || [])
      setStats(statsRes.data.data)
    } catch (error) {
      toast.error('Failed to fetch analytics')
    } finally {
      setLoading(false)
    }
  }

  const categoryColors = {
    road: '#3B82F6',
    drainage: '#10B981',
    water: '#06B6D4',
    sanitation: '#F59E0B',
    railway: '#8B5CF6',
    electricity: '#EF4444',
    pollution: '#6366F1',
    other: '#9CA3AF',
  }

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6366F1', '#06B6D4', '#9CA3AF']

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('nav.analytics')}</h1>

      <div className="flex space-x-4 border-b">
        {[
          { key: 'heatmap', label: 'Heatmap', icon: Map },
          { key: 'trends', label: 'Trends', icon: TrendingUp },
          { key: 'categories', label: 'Categories', icon: PieChartIcon },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center px-4 py-2 border-b-2 ${
              activeTab === tab.key
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card text-center">
            <p className="text-3xl font-bold text-primary-600">{stats.totalComplaints || 0}</p>
            <p className="text-sm text-gray-500">Total Complaints</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-green-600">{stats.resolvedComplaints || 0}</p>
            <p className="text-sm text-gray-500">Resolved</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-yellow-600">{stats.pendingComplaints || 0}</p>
            <p className="text-sm text-gray-500">Pending</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-blue-600">{stats.resolutionRate || 0}%</p>
            <p className="text-sm text-gray-500">Resolution Rate</p>
          </div>
        </div>
      )}

      {activeTab === 'heatmap' && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Complaint Density Heatmap</h2>
          <div className="h-[500px] bg-gray-100 rounded-lg">
            <MapContainer
              center={[28.6139, 77.2090]}
              zoom={10}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
              />
              {heatmapData.length > 0 && (
                <HeatLayer
                  points={heatmapData.map((d) => [
                    d.coordinates[1],
                    d.coordinates[0],
                    d.count,
                  ])}
                  radius={25}
                  blur={15}
                  maxZoom={15}
                />
              )}
            </MapContainer>
          </div>
        </div>
      )}

      {activeTab === 'trends' && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Monthly Trends</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.monthlyTrend || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id.month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Complaints by Category</h2>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.categoryBreakdown?.map((c) => ({
                      name: c._id,
                      value: c.count,
                    })) || []}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {stats?.categoryBreakdown?.map((entry, index) => (
                      <Cell key={entry._id} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Complaints by Status</h2>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.byStatus?.map((s) => ({
                      name: s._id,
                      value: s.count,
                    })) || []}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {(stats?.byStatus || []).map((entry, index) => (
                      <Cell key={entry._id} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Analytics
