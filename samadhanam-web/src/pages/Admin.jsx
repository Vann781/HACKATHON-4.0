import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Users, Settings, BarChart3, Shield, AlertTriangle, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { adminAPI } from '../services/api'

const Admin = () => {
  const { t } = useTranslation()
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchData()
  }, [activeTab])

  const fetchData = async () => {
    setLoading(true)
    try {
      if (activeTab === 'overview') {
        const statsRes = await adminAPI.getStats()
        setStats(statsRes.data.data)
      } else if (activeTab === 'users') {
        const usersRes = await adminAPI.getUsers({ limit: 50 })
        setUsers(usersRes.data.data)
      }
    } catch (error) {
      toast.error('Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await adminAPI.updateUser(userId, { role: newRole })
      toast.success('Role updated')
      fetchData()
    } catch (error) {
      toast.error('Failed to update role')
    }
  }

  const handleBanUser = async (userId) => {
    if (!confirm('Are you sure you want to ban this user?')) return
    
    try {
      await adminAPI.banUser(userId)
      toast.success('User banned')
      fetchData()
    } catch (error) {
      toast.error('Failed to ban user')
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Admin Panel</h1>

      <div className="flex space-x-4 border-b">
        {[
          { key: 'overview', label: 'Overview', icon: BarChart3 },
          { key: 'users', label: 'Users', icon: Users },
          { key: 'settings', label: 'Settings', icon: Settings },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center px-4 py-2 border-b-2 ${
              activeTab === tab.key
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500'
            }`}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && stats && (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats.totalUsers}</p>
                <p className="text-gray-500">Total Users</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats.totalComplaints}</p>
                <p className="text-gray-500">Total Complaints</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats.pendingComplaints}</p>
                <p className="text-gray-500">Pending</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold">{stats.resolutionRate}%</p>
                <p className="text-gray-500">Resolution Rate</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-2">Name</th>
                <th className="text-left py-3 px-2">Phone</th>
                <th className="text-left py-3 px-2">Role</th>
                <th className="text-left py-3 px-2">Status</th>
                <th className="text-left py-3 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-2">{user.name}</td>
                  <td className="py-3 px-2 font-mono text-sm">{user.phone}</td>
                  <td className="py-3 px-2">
                    <select
                      value={user.role}
                      onChange={(e) => handleUpdateRole(user._id, e.target.value)}
                      className="text-sm border rounded px-2 py-1"
                    >
                      <option value="citizen">Citizen</option>
                      <option value="field_official">Field Official</option>
                      <option value="district">District</option>
                      <option value="state">State</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3 px-2">
                    {user.isBanned ? (
                      <span className="badge badge-danger">Banned</span>
                    ) : (
                      <span className="badge badge-success">Active</span>
                    )}
                  </td>
                  <td className="py-3 px-2">
                    {!user.isBanned && (
                      <button
                        onClick={() => handleBanUser(user._id)}
                        className="text-red-600 hover:underline text-sm"
                      >
                        Ban
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Platform Settings</h2>
          <p className="text-gray-500">Settings configuration coming soon...</p>
        </div>
      )}
    </div>
  )
}

export default Admin
