'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';
import { useProjectStore } from '@/stores/project';
import { useLanguage } from '@/contexts/LanguageContext';
import { FileUpload } from '@/components/upload/FileUpload';
import { Button } from '@/components/ui/Button';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { useNotifications } from '@/components/ui/NotificationCenter';
import { 
  Video, 
  ArrowLeft,
  Upload,
  FileText,
  Sparkles,
  Clock,
  Volume2,
  Palette,
  ChevronRight,
  Info
} from 'lucide-react';
import Link from 'next/link';
import type { ProjectCreateRequest } from '@/types';

export default function UploadPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { createProject, loading } = useProjectStore();
  const { t } = useLanguage();
  const { success, error } = useNotifications();
  const [uploadStep, setUploadStep] = useState(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [projectMetadata, setProjectMetadata] = useState<ProjectCreateRequest>({
    title: '',
    description: '',
    target_duration_minutes: 10,
    visual_style: 'realistic',
    voice_type: 'female',
  });

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setProjectMetadata(prev => ({
      ...prev,
      title: file.name.replace(/\.[^/.]+$/, '') // Remove extension
    }));
    setUploadStep(2);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      await createProject(selectedFile, projectMetadata);
      success('Upload realizado!', 'Seu projeto está sendo processado.');
      router.push('/dashboard');
    } catch (err: any) {
      error('Erro no upload', 'Tente novamente ou use um arquivo diferente.');
    }
  };

  const visualStyles = [
    { value: 'realistic', label: 'Realista', icon: '🎬' },
    { value: 'cartoon', label: 'Cartoon', icon: '🎨' },
    { value: 'artistic', label: 'Artístico', icon: '🖼️' },
    { value: 'minimalist', label: 'Minimalista', icon: '⚡' },
  ];

  const voiceTypes = [
    { value: 'male', label: 'Masculina', icon: '👨' },
    { value: 'female', label: 'Feminina', icon: '👩' },
    { value: 'neutral', label: 'Neutra', icon: '🎙️' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link 
                href="/dashboard" 
                className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Voltar</span>
              </Link>
              <div className="border-l border-gray-700 h-6 mx-2" />
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Video className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">Book2Video</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <LanguageSelector />
              <div className="flex items-center space-x-2">
                <span className="text-gray-300 text-sm">{user?.email}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="text-gray-400 hover:text-white"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-12">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${uploadStep >= 1 ? 'text-cyan-400' : 'text-gray-500'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                uploadStep >= 1 ? 'border-cyan-400 bg-cyan-400/20' : 'border-gray-600'
              }`}>
                <FileText className="w-5 h-5" />
              </div>
              <span className="font-medium">Arquivo</span>
            </div>
            
            <ChevronRight className="w-5 h-5 text-gray-600" />
            
            <div className={`flex items-center space-x-2 ${uploadStep >= 2 ? 'text-cyan-400' : 'text-gray-500'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                uploadStep >= 2 ? 'border-cyan-400 bg-cyan-400/20' : 'border-gray-600'
              }`}>
                <Settings className="w-5 h-5" />
              </div>
              <span className="font-medium">Configurações</span>
            </div>
            
            <ChevronRight className="w-5 h-5 text-gray-600" />
            
            <div className={`flex items-center space-x-2 ${uploadStep >= 3 ? 'text-cyan-400' : 'text-gray-500'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                uploadStep >= 3 ? 'border-cyan-400 bg-cyan-400/20' : 'border-gray-600'
              }`}>
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="font-medium">Processar</span>
            </div>
          </div>
        </div>

        {/* Step 1: File Upload */}
        {uploadStep === 1 && (
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 text-center">
              Faça upload do seu livro
            </h1>
            <p className="text-gray-300 text-center mb-8">
              Transforme seu texto em um vídeo narrado profissional com IA
            </p>

            <FileUpload 
              onUpload={(file) => handleFileSelect(file)}
              acceptedTypes={['.txt', '.pdf', '.doc', '.docx', '.epub']}
              maxSize={50 * 1024 * 1024} // 50MB
              loading={loading}
            />

            <div className="mt-8 bg-gray-800/30 border border-gray-700 rounded-lg p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center">
                <Info className="w-5 h-5 mr-2 text-cyan-400" />
                Formatos suportados
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {['PDF', 'TXT', 'DOC', 'DOCX', 'EPUB'].map((format) => (
                  <div key={format} className="flex items-center justify-center bg-gray-800/50 rounded-lg p-3">
                    <FileText className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-gray-300 text-sm font-medium">{format}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Configuration */}
        {uploadStep === 2 && selectedFile && (
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 text-center">
              Configure seu vídeo
            </h1>
            <p className="text-gray-300 text-center mb-8">
              Personalize o estilo e duração do seu vídeo
            </p>

            <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-6 space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Título do Projeto
                </label>
                <input
                  type="text"
                  value={projectMetadata.title}
                  onChange={(e) => setProjectMetadata(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:outline-none"
                  placeholder="Digite o título do seu projeto"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Descrição (opcional)
                </label>
                <textarea
                  value={projectMetadata.description}
                  onChange={(e) => setProjectMetadata(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-cyan-500 focus:outline-none"
                  rows={3}
                  placeholder="Descreva seu projeto..."
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Duração do Vídeo
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="5"
                    max="30"
                    value={projectMetadata.target_duration_minutes}
                    onChange={(e) => setProjectMetadata(prev => ({ 
                      ...prev, 
                      target_duration_minutes: parseInt(e.target.value) 
                    }))}
                    className="flex-1"
                  />
                  <span className="text-cyan-400 font-medium min-w-[80px]">
                    {projectMetadata.target_duration_minutes} minutos
                  </span>
                </div>
              </div>

              {/* Visual Style */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Palette className="w-4 h-4 inline mr-1" />
                  Estilo Visual
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {visualStyles.map((style) => (
                    <button
                      key={style.value}
                      onClick={() => setProjectMetadata(prev => ({ ...prev, visual_style: style.value }))}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        projectMetadata.visual_style === style.value
                          ? 'border-cyan-500 bg-cyan-500/10'
                          : 'border-gray-600 hover:border-gray-500'
                      }`}
                    >
                      <div className="text-2xl mb-1">{style.icon}</div>
                      <div className="text-sm text-gray-300">{style.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Voice Type */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Volume2 className="w-4 h-4 inline mr-1" />
                  Tipo de Voz
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {voiceTypes.map((voice) => (
                    <button
                      key={voice.value}
                      onClick={() => setProjectMetadata(prev => ({ ...prev, voice_type: voice.value }))}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        projectMetadata.voice_type === voice.value
                          ? 'border-cyan-500 bg-cyan-500/10'
                          : 'border-gray-600 hover:border-gray-500'
                      }`}
                    >
                      <div className="text-2xl mb-1">{voice.icon}</div>
                      <div className="text-sm text-gray-300">{voice.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={() => setUploadStep(1)}
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
              <Button
                onClick={() => setUploadStep(3)}
                disabled={!projectMetadata.title}
                className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
              >
                Continuar
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Review & Process */}
        {uploadStep === 3 && selectedFile && (
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 text-center">
              Pronto para criar seu vídeo!
            </h1>
            <p className="text-gray-300 text-center mb-8">
              Revise as configurações e inicie o processamento
            </p>

            <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-6 space-y-4">
              <h3 className="text-white font-semibold mb-4">Resumo do Projeto</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Arquivo:</span>
                  <span className="text-white">{selectedFile.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Tamanho:</span>
                  <span className="text-white">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Título:</span>
                  <span className="text-white">{projectMetadata.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Duração:</span>
                  <span className="text-white">{projectMetadata.target_duration_minutes} minutos</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Estilo Visual:</span>
                  <span className="text-white">
                    {visualStyles.find(s => s.value === projectMetadata.visual_style)?.label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Tipo de Voz:</span>
                  <span className="text-white">
                    {voiceTypes.find(v => v.value === projectMetadata.voice_type)?.label}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-700">
                <div className="bg-cyan-900/20 border border-cyan-700/50 rounded-lg p-4">
                  <p className="text-cyan-400 text-sm">
                    <Sparkles className="w-4 h-4 inline mr-1" />
                    Seu vídeo será processado usando IA avançada. O tempo estimado é de 3-5 minutos.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={() => setUploadStep(2)}
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
              <Button
                onClick={handleUpload}
                loading={loading}
                className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
              >
                {loading ? 'Processando...' : 'Criar Vídeo'}
                <Sparkles className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}