import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../store'
import { 
  FileText, CheckCircle, Clock, AlertTriangle, TrendingUp, 
  Filter, ChevronDown, MapPin, Calendar, Eye
} from 'lucide-react'
import toast from 'react-hot-toast'
import { complaintAPI } from '../services/api'
import { format } from 'date-fns'

const Dashboard = () => {
  const { t } = useTranslation()
  const { user } = useAuthStore()
  const [complaints, setComplaints] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({ status: '', category: '' })
  const [page, setPage] = useState(1)

  useEffect(() => {
    fetchDashboard()
  }, [filter, page])

  const fetchDashboard = async () => {
    setLoading(true)
    try {
      const response = await complaintAPI.getDashboard({
        ...filter,
        page,
        limit: 20,
      })
      setComplaints(response.data.data)
      setStats(response.data.stats)
    } catch (error) {
      toast.error('Failed to fetch complaints')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (id, status) => {
    try {
      await complaintAPI.updateStatus(id, { status })
      toast.success('Status updated')
      fetchDashboard()
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const getStatusBadge = (status) => {
    const styles = {
      submitted: 'badge-info',
      under_review: 'badge-warning',
      assigned: 'badge-info',
      in_progress: 'badge-warning',
      resolved: 'badge-success',
      escalated: 'badge-danger',
      rejected: 'badge-danger',
    }
    return styles[status] || 'badge-info'
  }

  const getPriorityColor = (priority) => {
    const colors = {
      critical: 'text-red-600',
      high: 'text-orange-600',
      medium: 'text-yellow-600',
      low: 'text-green-600',
    }
    return colors[priority] || 'text-gray-600'
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('dashboard.title')}</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: stats.total || 0, icon: FileText, color: 'text-blue-600' },
          { label: 'Pending', value: (stats.submitted || 0) + (stats.assigned || 0), icon: Clock, color: 'text-yellow-600' },
          { label: 'In Progress', value: stats.in_progress || 0, icon: TrendingUp, color: 'text-orange-600' },
          { label: 'Resolved', value: stats.resolved || 0, icon: CheckCircle, color: 'text-green-600' },
        ].map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-4 mb-4">
          <select
            value={filter.status}
            onChange={(e) => setFilter({ ...filter, status: e.target.value })}
            className="input w-auto"
          >
            <option value="">All Status</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="escalated">Escalated</option>
          </select>

          <select
            value={filter.category}
            onChange={(e) => setFilter({ ...filter, category: e.target.value })}
            className="input w-auto"
          >
            <option value="">All Categories</option>
            <option value="road">Road</option>
            <option value="drainage">Drainage</option>
            <option value="water">Water</option>
            <option value="sanitation">Sanitation</option>
            <option value="electricity">Electricity</option>
            <option value="pollution">Pollution</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-2">ID</th>
                <th className="text-left py-3 px-2">Category</th>
                <th className="text-left py-3 px-2">Location</th>
                <th className="text-left py-3 px-2">Status</th>
                <th className="text-left py-3 px-2">Priority</th>
                <th className="text-left py-3 px-2">Date</th>
                <th className="text-left py-3 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint) => (
                <tr key={complaint._id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-2 font-mono text-sm">
                    {complaint.complaintId}
                  </td>
                  <td className="py-3 px-2 capitalize">{complaint.category}</td>
                  <td className="py-3 px-2 text-sm">
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                      {complaint.location?.district}
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`badge ${getStatusBadge(complaint.status)}`}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className={`py-3 px-2 capitalize ${getPriorityColor(complaint.priority)}`}>
                    {complaint.priority}
                  </td>
                  <td className="py-3 px-2 text-sm text-gray-500">
                    {format(new Date(complaint.createdAt), 'MMM d')}
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center space-x-2">
                      <select
                        onChange={(e) => handleStatusUpdate(complaint._id, e.target.value)}
                        value={complaint.status}
                        className="text-sm border rounded px-2 py-1"
                      >
                        <option value="under_review">Under Review</option>
                        <option value="assigned">Assigned</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {complaints.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No complaints found
          </div>
        )}

        <div className="flex justify-between mt-4">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="btn btn-secondary"
          >
            Previous
          </button>
          <span className="text-gray-500">Page {page}</span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={complaints.length < 20}
            className="btn btn-secondary"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
