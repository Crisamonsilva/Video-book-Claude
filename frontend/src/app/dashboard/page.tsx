'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';
import { useProjectStore } from '@/stores/project';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/Button';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { 
  Plus, 
  Video, 
  FileText, 
  Clock, 
  Download,
  Play,
  Trash2,
  Settings,
  LogOut,
  Search,
  Filter,
  Grid,
  List,
  MoreVertical,
  Upload
} from 'lucide-react';
import { FileUpload } from '@/components/upload/FileUpload';
import type { ProjectCreateRequest } from '@/types';

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { projects, loading, fetchProjects, createProject } = useProjectStore();
  const { t } = useLanguage();
  const [showUpload, setShowUpload] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    fetchProjects();
  }, [user, fetchProjects, router]);

  const handleNewProject = () => {
    router.push('/upload');
  };

  const handleUpload = async (file: File, metadata: ProjectCreateRequest) => {
    try {
      await createProject(file, metadata);
      setShowUpload(false);
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };

  const filteredProjects = projects.filter(project =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-400 bg-green-400/10';
      case 'processing': return 'text-yellow-400 bg-yellow-400/10';
      case 'failed': return 'text-red-400 bg-red-400/10';
      default: return 'text-gray-400 bg-gray-400/10';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Concluído';
      case 'processing': return 'Processando';
      case 'failed': return 'Falhou';
      case 'pending': return 'Pendente';
      default: return status;
    }
  };

  if (showUpload) {
    return (
      <div className="min-h-screen bg-black">
        <header className="bg-black/90 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  onClick={() => setShowUpload(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ← Voltar ao Dashboard
                </Button>
              </div>
              <LanguageSelector />
            </div>
          </div>
        </header>
        
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Criar Novo Projeto</h1>
            <p className="text-gray-400">Envie seu livro e transforme em vídeo com IA</p>
          </div>
          <FileUpload onUpload={handleUpload} loading={loading} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-black/90 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Video className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">Book2Video</span>
              </div>
              <span className="text-gray-400">Dashboard</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <LanguageSelector />
              <div className="flex items-center space-x-2 text-gray-300">
                <span className="text-sm">Olá, {user?.full_name}</span>
                <Button
                  variant="ghost"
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Meus Projetos</h1>
            <p className="text-gray-400">Gerencie seus vídeos criados com IA</p>
          </div>
          
          <Button
            onClick={handleNewProject}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 mt-4 sm:mt-0"
          >
            <Plus className="w-4 h-4 mr-2" />
            Novo Projeto
          </Button>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar projetos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-800/50 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <Button variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800">
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </Button>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'grid' ? 'primary' : 'ghost'}
              onClick={() => setViewMode('grid')}
              className={viewMode === 'grid' ? 'bg-cyan-600' : 'text-gray-400 hover:text-white'}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'primary' : 'ghost'}
              onClick={() => setViewMode('list')}
              className={viewMode === 'list' ? 'bg-cyan-600' : 'text-gray-400 hover:text-white'}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Projects Grid/List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
            <span className="ml-2 text-gray-400">Carregando projetos...</span>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-medium text-white mb-2">Nenhum projeto encontrado</h3>
            <p className="text-gray-400 mb-6">Comece criando seu primeiro vídeo a partir de um livro</p>
            <Button
              onClick={() => setShowUpload(true)}
              className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
            >
              <Upload className="w-4 h-4 mr-2" />
              Criar Primeiro Projeto
            </Button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div key={project.id} className="bg-gray-800/30 border border-gray-700 rounded-xl p-6 hover:border-gray-600 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-cyan-800 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white truncate max-w-40">{project.title}</h3>
                      <p className="text-sm text-gray-400">{new Date(project.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Button variant="ghost" className="text-gray-400 hover:text-white">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="mb-4">
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                    {getStatusText(project.status)}
                  </div>
                </div>
                
                {project.description && (
                  <p className="text-gray-400 text-sm mb-4 line-clamp-2">{project.description}</p>
                )}
                
                <div className="flex items-center text-sm text-gray-400 mb-4">
                  <Clock className="w-4 h-4 mr-1" />
                  {project.target_duration_minutes} min
                </div>
                
                <div className="flex space-x-2">
                  {project.status === 'completed' && (
                    <>
                      <Button size="sm" className="flex-1 bg-cyan-600 hover:bg-cyan-700">
                        <Play className="w-4 h-4 mr-1" />
                        Assistir
                      </Button>
                      <Button size="sm" variant="outline" className="border-gray-600 text-gray-300">
                        <Download className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                  {project.status === 'processing' && (
                    <div className="flex-1 bg-yellow-600/20 text-yellow-400 rounded-lg px-3 py-1 text-sm text-center">
                      Processando...
                    </div>
                  )}
                  {project.status === 'failed' && (
                    <Button size="sm" variant="outline" className="flex-1 border-red-600 text-red-400">
                      Tentar Novamente
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-800/30 border border-gray-700 rounded-xl overflow-hidden">
            <div className="grid grid-cols-12 gap-4 p-4 text-sm font-medium text-gray-400 border-b border-gray-700">
              <div className="col-span-4">Projeto</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2">Duração</div>
              <div className="col-span-2">Criado</div>
              <div className="col-span-2">Ações</div>
            </div>
            {filteredProjects.map((project) => (
              <div key={project.id} className="grid grid-cols-12 gap-4 p-4 border-b border-gray-700 last:border-b-0 hover:bg-gray-800/20">
                <div className="col-span-4 flex items-center space-x-3">
                  <div className="w-8 h-8 bg-cyan-800 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div>
                    <div className="font-medium text-white">{project.title}</div>
                    {project.description && (
                      <div className="text-sm text-gray-400 truncate max-w-60">{project.description}</div>
                    )}
                  </div>
                </div>
                <div className="col-span-2 flex items-center">
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                    {getStatusText(project.status)}
                  </div>
                </div>
                <div className="col-span-2 flex items-center text-gray-400">
                  {project.target_duration_minutes} min
                </div>
                <div className="col-span-2 flex items-center text-gray-400">
                  {new Date(project.created_at).toLocaleDateString()}
                </div>
                <div className="col-span-2 flex items-center space-x-2">
                  {project.status === 'completed' && (
                    <>
                      <Button size="sm" className="bg-cyan-600 hover:bg-cyan-700">
                        <Play className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="border-gray-600 text-gray-300">
                        <Download className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                  <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}