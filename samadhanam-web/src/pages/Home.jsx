import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { MapPin, FileText, TrendingUp, ArrowRight, Shield, Zap, Globe } from 'lucide-react'

const Home = () => {
  const { t } = useTranslation()

  const features = [
    {
      icon: <MapPin className="w-6 h-6" />,
      title: 'Geotagged Reporting',
      description: 'Report issues with precise location data for accurate routing to authorities.',
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'AI Classification',
      description: 'Instant issue categorization and priority detection using machine learning.',
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Anonymous & Safe',
      description: 'Your identity is protected. Report corruption without fear.',
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Real-time Tracking',
      description: 'Track your complaint status with automatic notifications.',
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: 'Multilingual',
      description: 'Available in English, Hindi, and regional languages.',
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: 'Open Data API',
      description: 'Transparent data access for researchers and journalists.',
    },
  ]

  const stats = [
    { label: 'Complaints Filed', value: '10,000+' },
    { label: 'Resolved', value: '7,500+' },
    { label: 'Cities Covered', value: '50+' },
  ]

  return (
    <div className="space-y-16">
      <section className="text-center py-16 bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl text-white">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">{t('home.title')}</h1>
          <p className="text-xl md:text-2xl text-primary-100 mb-8">
            {t('home.tagline')}
          </p>
          <p className="text-lg text-primary-200 mb-8 max-w-2xl mx-auto">
            {t('home.description')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/report" className="btn bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3">
              {t('home.reportBtn')}
              <ArrowRight className="w-5 h-5 ml-2 inline" />
            </Link>
            <Link to="/track" className="btn bg-primary-700 text-white hover:bg-primary-600 text-lg px-8 py-3">
              {t('home.trackBtn')}
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat, index) => (
          <div key={index} className="text-center">
            <div className="text-3xl md:text-4xl font-bold text-primary-600">{stat.value}</div>
            <div className="text-gray-600 mt-1">{stat.label}</div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-3xl font-bold text-center mb-12">Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div key={index} className="card hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 mb-4">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-100 rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Ready to make a difference?</h2>
        <p className="text-gray-600 mb-6">Join thousands of citizens working together for better cities.</p>
        <Link to="/report" className="btn btn-primary text-lg px-8 py-3">
          {t('home.reportBtn')}
        </Link>
      </section>
    </div>
  )
}

export default Home
