'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  BookOpen, 
  Video, 
  Zap, 
  Star, 
  ArrowRight, 
  Play,
  Users,
  Globe,
  Award,
  ChevronRight,
  Check,
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { t } = useLanguage();

  const features = [
    {
      icon: BookOpen,
      title: t('features.upload.title'),
      description: t('features.upload.description'),
    },
    {
      icon: Zap,
      title: t('features.ai.title'),
      description: t('features.ai.description'),
    },
    {
      icon: Video,
      title: t('features.video.title'),
      description: t('features.video.description'),
    },
  ];

  const stats = [
    { label: t('stats.videosGenerated'), value: '3.891+' },
    { label: t('stats.happyUsers'), value: '1.247+' },
    { label: t('stats.processingTime'), value: '3,5 min' },
    { label: t('stats.successRate'), value: '98,3%' },
  ];

  const testimonials = [
    {
      name: t('testimonials.user1.name'),
      role: t('testimonials.user1.role'),
      content: t('testimonials.user1.content'),
      rating: 5,
    },
    {
      name: t('testimonials.user2.name'),
      role: t('testimonials.user2.role'),
      content: t('testimonials.user2.content'),
      rating: 5,
    },
    {
      name: t('testimonials.user3.name'),
      role: t('testimonials.user3.role'),
      content: t('testimonials.user3.content'),
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-black/90 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Video className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Book2Video</span>
            </div>
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-300 hover:text-white transition-colors">{t('nav.features')}</a>
              <a href="#pricing" className="text-gray-300 hover:text-white transition-colors">{t('nav.pricing')}</a>
              <a href="#testimonials" className="text-gray-300 hover:text-white transition-colors">{t('nav.testimonials')}</a>
              <LanguageSelector />
              <Button
                variant="outline"
                onClick={() => router.push('/auth/login')}
                className="border-gray-600 text-gray-300 hover:bg-gray-800 hover:border-gray-500"
              >
                {t('nav.signIn')}
              </Button>
              <Button
                onClick={() => router.push('/auth/register')}
                className="bg-cyan-600 hover:bg-cyan-700"
              >
                {t('nav.getStarted')}
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 lg:py-32 bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-full text-cyan-400 text-sm font-medium mb-8">
              <Star className="w-4 h-4 mr-2" />
              {t('hero.powered')}
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6">
              {t('hero.title1')}{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                {t('hero.title2')}
              </span>
              {' '}{t('hero.title3')}
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
              {t('hero.subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Button
                size="lg"
                onClick={() => router.push('/auth/register')}
                className="h-14 px-8 text-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
              >
                {t('hero.createVideos')}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-14 px-8 text-lg border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                <Play className="w-5 h-5 mr-2" />
                {t('hero.watchDemo')}
              </Button>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl lg:text-3xl font-bold text-white mb-1">
                    {stat.value}
                  </div>
                  <div className="text-gray-400 text-sm lg:text-base">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              {t('features.title')}
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              {t('features.subtitle')}
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={feature.title} className="relative">
                <div className="bg-gray-800/50 border border-gray-700 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all card-hover">
                  <div className="w-12 h-12 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg flex items-center justify-center mb-6">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-300 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
                {index < features.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ChevronRight className="w-8 h-8 text-gray-600" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-gradient-to-r from-gray-900 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              {t('testimonials.title')}
            </h2>
            <p className="text-xl text-gray-300">
              {t('testimonials.subtitle')}
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <div key={testimonial.name} className="bg-gray-800/50 border border-gray-700 p-8 rounded-2xl shadow-lg">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-300 mb-6 italic">"{testimonial.content}"</p>
                <div>
                  <div className="font-semibold text-white">{testimonial.name}</div>
                  <div className="text-gray-400 text-sm">{testimonial.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 bg-gray-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              {t('pricing.title')}
            </h2>
            <p className="text-xl text-gray-300">
              {t('pricing.subtitle')}
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-gray-800/50 border border-gray-700 p-8 rounded-2xl hover:border-cyan-500 transition-colors">
              <h3 className="text-2xl font-bold text-white mb-2">{t('pricing.free')}</h3>
              <div className="text-4xl font-bold text-white mb-6">
                $0<span className="text-lg font-normal text-gray-400">/mês</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.free.videos')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.free.duration')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.free.processing')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.free.quality')}</span>
                </li>
              </ul>
              <Button variant="outline" fullWidth className="border-gray-600 text-gray-300 hover:bg-gray-700">
                {t('pricing.free.button')}
              </Button>
            </div>
            
            <div className="bg-gradient-to-b from-gray-800 to-gray-900 border-2 border-cyan-500 p-8 rounded-2xl relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                  {t('pricing.mostPopular')}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">{t('pricing.pro')}</h3>
              <div className="text-4xl font-bold text-white mb-6">
                $29<span className="text-lg font-normal text-gray-400">/mês</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.pro.videos')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.pro.duration')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.pro.processing')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.pro.quality')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.pro.priority')}</span>
                </li>
              </ul>
              <Button fullWidth className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
                {t('pricing.pro.button')}
              </Button>
            </div>
            
            <div className="bg-gray-800/50 border border-gray-700 p-8 rounded-2xl hover:border-purple-500 transition-colors">
              <h3 className="text-2xl font-bold text-white mb-2">{t('pricing.enterprise')}</h3>
              <div className="text-4xl font-bold text-white mb-6">
                $99<span className="text-lg font-normal text-gray-400">/mês</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.enterprise.videos')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.enterprise.duration')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.enterprise.processing')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.enterprise.quality')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.enterprise.api')}</span>
                </li>
                <li className="flex items-center">
                  <Check className="w-5 h-5 text-green-400 mr-3" />
                  <span className="text-gray-300">{t('pricing.enterprise.branding')}</span>
                </li>
              </ul>
              <Button variant="outline" fullWidth className="border-gray-600 text-gray-300 hover:bg-gray-700">
                {t('pricing.enterprise.button')}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-cyan-600 to-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            {t('cta.title')}
          </h2>
          <p className="text-xl text-cyan-100 mb-8">
            {t('cta.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              onClick={() => router.push('/auth/register')}
              className="h-14 px-8 text-lg bg-white text-cyan-600 hover:bg-gray-50"
            >
              {t('cta.startFree')}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-14 px-8 text-lg border-white text-white hover:bg-white/10"
            >
              {t('cta.scheduleDemo')}
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black py-16 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Video className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">Book2Video</span>
              </div>
              <p className="text-gray-400 mb-4">
                {t('footer.description')}
              </p>
              <div className="flex space-x-4">
                <Users className="w-5 h-5 text-gray-500 hover:text-gray-300 transition-colors" />
                <Globe className="w-5 h-5 text-gray-500 hover:text-gray-300 transition-colors" />
                <Award className="w-5 h-5 text-gray-500 hover:text-gray-300 transition-colors" />
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">{t('footer.product')}</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.features')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.pricing')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.api')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.integration')}</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">{t('footer.company')}</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.about')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.blog')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.careers')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.contact')}</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">{t('footer.support')}</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.documentation')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.helpCenter')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.privacy')}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t('footer.terms')}</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 mt-8 text-center text-gray-400">
            <p>{t('footer.rights')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}