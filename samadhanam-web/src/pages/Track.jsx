import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { Search, MapPin, Calendar, Clock, CheckCircle, AlertCircle, Loader2, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { complaintAPI } from '../services/api'
import { format } from 'date-fns'

const Track = () => {
  const { t } = useTranslation()
  const { id: urlId } = useParams()
  const [complaintId, setComplaintId] = useState(urlId || '')
  const [loading, setLoading] = useState(false)
  const [complaint, setComplaint] = useState(null)

  const statusSteps = [
    { key: 'submitted', label: 'Submitted' },
    { key: 'under_review', label: 'Under Review' },
    { key: 'assigned', label: 'Assigned' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'resolved', label: 'Resolved' },
  ]

  const getStatusColor = (status) => {
    const colors = {
      submitted: 'bg-blue-100 text-blue-800',
      under_review: 'bg-yellow-100 text-yellow-800',
      assigned: 'bg-purple-100 text-purple-800',
      in_progress: 'bg-orange-100 text-orange-800',
      resolved: 'bg-green-100 text-green-800',
      escalated: 'bg-red-100 text-red-800',
      rejected: 'bg-gray-100 text-gray-800',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getCurrentStep = (status) => {
    return statusSteps.findIndex((step) => step.key === status)
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!complaintId.trim()) return

    setLoading(true)
    try {
      const response = await complaintAPI.getById(complaintId)
      setComplaint(response.data.data)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Complaint not found')
      setComplaint(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (urlId) {
      setComplaintId(urlId)
      handleSearch({ preventDefault: () => {} })
    }
  }, [urlId])

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">{t('track.title')}</h1>

      <form onSubmit={handleSearch} className="card mb-8">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value)}
              placeholder={t('track.placeholder')}
              className="input pl-10"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !complaintId.trim()}
            className="btn btn-primary flex items-center"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('track.search')}
          </button>
        </div>
      </form>

      {complaint && (
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{complaint.complaintId}</h2>
              <span className={`badge ${getStatusColor(complaint.status)}`}>
                {t(`track.status.${complaint.status}`) || complaint.status}
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center text-gray-600">
                <MapPin className="w-5 h-5 mr-2" />
                <span>
                  {complaint.location?.address || 
                    `${complaint.location?.district}, ${complaint.location?.state}`}
                </span>
              </div>
              <div className="flex items-center text-gray-600">
                <Calendar className="w-5 h-5 mr-2" />
                <span>{format(new Date(complaint.createdAt), 'PPP')}</span>
              </div>
            </div>

            {complaint.category && (
              <div className="mb-4">
                <span className="text-sm text-gray-500">Category:</span>
                <span className="ml-2 badge badge-info capitalize">{complaint.category}</span>
              </div>
            )}

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-gray-600">{complaint.description}</p>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">Status Timeline</h3>
            <div className="flex items-center justify-between">
              {statusSteps.map((step, index) => {
                const currentIndex = getCurrentStep(complaint.status)
                const isCompleted = index <= currentIndex
                const isActive = index === currentIndex

                return (
                  <div key={step.key} className="flex-1 flex items-center">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isCompleted
                            ? 'bg-green-500 text-white'
                            : isActive
                            ? 'bg-primary-500 text-white'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle className="w-5 h-5" />
                        ) : (
                          <span className="text-sm">{index + 1}</span>
                        )}
                      </div>
                      <span className="text-xs mt-2 text-center">{step.label}</span>
                    </div>
                    {index < statusSteps.length - 1 && (
                      <div
                        className={`flex-1 h-1 mx-2 ${
                          index < currentIndex ? 'bg-green-500' : 'bg-gray-200'
                        }`}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {complaint.escalationHistory && complaint.escalationHistory.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-4">Escalation History</h3>
              <div className="space-y-3">
                {complaint.escalationHistory.map((esc, index) => (
                  <div key={index} className="flex items-center text-sm">
                    <AlertCircle className="w-4 h-4 mr-2 text-red-500" />
                    <span>Escalated to Level {esc.level}</span>
                    <span className="text-gray-400 mx-2">|</span>
                    <span className="text-gray-500">
                      {format(new Date(esc.escalatedAt), 'PPP p')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {complaint.status === 'resolved' && complaint.resolutionProofUrl && (
            <div className="card">
              <h3 className="font-semibold mb-4">Resolution Proof</h3>
              <img
                src={complaint.resolutionProofUrl}
                alt="Resolution proof"
                className="w-full max-h-64 object-cover rounded-lg"
              />
              {complaint.resolvedDescription && (
                <p className="mt-4 text-gray-600">{complaint.resolvedDescription}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Track
