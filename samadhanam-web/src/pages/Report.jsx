import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Camera, MapPin, Loader2, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { complaintAPI } from '../services/api'

const categories = [
  { value: 'road', label: 'Road / Pothole' },
  { value: 'drainage', label: 'Drainage / Flooding' },
  { value: 'water', label: 'Water Supply' },
  { value: 'sanitation', label: 'Sanitation / Garbage' },
  { value: 'railway', label: 'Railway' },
  { value: 'electricity', label: 'Electricity' },
  { value: 'pollution', label: 'Pollution' },
  { value: 'other', label: 'Other' },
]

const Report = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState([])
  const [location, setLocation] = useState(null)
  const [locationError, setLocationError] = useState('')
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    isCorruption: false,
    corruptionDetails: '',
  })

  const getLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser')
      return
    }

    setLocationError('')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        toast.success('Location captured!')
      },
      () => {
        setLocationError('Unable to retrieve your location')
      }
    )
  }

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files)
    if (selectedFiles.length > 5) {
      toast.error('Maximum 5 files allowed')
      return
    }
    setFiles(selectedFiles)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!location) {
      toast.error('Please capture your location')
      return
    }

    setLoading(true)

    try {
      const formDataToSend = new FormData()
      formDataToSend.append('category', formData.category)
      formDataToSend.append('description', formData.description)
      formDataToSend.append('latitude', location.latitude)
      formDataToSend.append('longitude', location.longitude)
      formDataToSend.append('isCorruption', formData.isCorruption)

      if (formData.isCorruption) {
        formDataToSend.append('corruptionDetails', formData.corruptionDetails)
      }

      files.forEach((file) => {
        formDataToSend.append('media', file)
      })

      const response = await complaintAPI.submit(formDataToSend)
      const { complaintId } = response.data.data

      toast.success(t('report.success'))
      navigate(`/track/${complaintId}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit complaint')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">{t('report.title')}</h1>
      <p className="text-gray-600 mb-8">{t('report.description')}</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('report.category')}
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="input"
            required
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('report.location')}
          </label>
          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={getLocation}
              className="btn btn-secondary flex items-center"
            >
              <MapPin className="w-5 h-5 mr-2" />
              {location ? 'Update Location' : 'Get Current Location'}
            </button>
            {location && (
              <span className="text-sm text-green-600">
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </span>
            )}
          </div>
          {locationError && (
            <div className="flex items-center text-red-500 mt-2">
              <AlertCircle className="w-4 h-4 mr-1" />
              {locationError}
            </div>
          )}
        </div>

        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('report.descriptionLabel')}
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the issue in detail..."
            className="input min-h-[120px]"
            required
          />
        </div>

        <div className="card">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('report.uploadMedia')}
          </label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary-400 transition-colors"
          >
            <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600">Click to upload photos/videos</p>
            <p className="text-sm text-gray-400 mt-1">Max 5 files, 50MB each</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
          {files.length > 0 && (
            <div className="mt-4 grid grid-cols-4 gap-2">
              {files.map((file, index) => (
                <div key={index} className="relative bg-gray-100 rounded-lg p-2">
                  <p className="text-xs text-gray-500 truncate">{file.name}</p>
                  <button
                    type="button"
                    onClick={() => setFiles(files.filter((_, i) => i !== index))}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs"
                  >
                    x
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isCorruption}
              onChange={(e) => setFormData({ ...formData, isCorruption: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded"
            />
            <span className="text-sm font-medium text-gray-700">
              This is a corruption report (anonymous to officials)
            </span>
          </label>
          {formData.isCorruption && (
            <textarea
              value={formData.corruptionDetails}
              onChange={(e) => setFormData({ ...formData, corruptionDetails: e.target.value })}
              placeholder="Provide corruption details (optional)..."
              className="input mt-4 min-h-[80px]"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !location || !formData.category || !formData.description}
          className="btn btn-primary w-full text-lg py-3 flex items-center justify-center"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            t('report.submit')
          )}
        </button>
      </form>
    </div>
  )
}

export default Report
