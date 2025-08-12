# 📚➡️🎬 Book2Video - AI-Powered Book to Video Converter

<div align="center">

![Book2Video](https://via.placeholder.com/600x200/0EA5E9/FFFFFF?text=Book2Video+AI)

**Transforme qualquer livro em um vídeo narrado profissional usando Inteligência Artificial**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-100%25-blue?logo=typescript)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue?logo=docker)](https://www.docker.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-orange?logo=openai)](https://openai.com/)

</div>

## 🚀 Visão Geral

**Book2Video** é uma plataforma revolucionária que converte livros e textos em vídeos narrados de alta qualidade usando tecnologias de IA avançadas. O sistema analisa o conteúdo, gera narração com voz natural e cria cenas visuais automaticamente.

### ✨ Funcionalidades Principais

- 📖 **Upload Inteligente**: Suporte para PDF, TXT, DOC, DOCX, EPUB (até 50MB)
- 🎨 **Estilos Visuais**: Realista, Cartoon, Artístico, Minimalista
- 🎙️ **Vozes Naturais**: Opções masculina, feminina e neutra com ElevenLabs
- ⚡ **Processamento Rápido**: Vídeos prontos em 3-5 minutos
- 🌐 **Interface Bilíngue**: Português e Inglês
- 📱 **Design Responsivo**: Funciona perfeitamente em qualquer dispositivo
- 🔒 **Autenticação Segura**: JWT + middleware de segurança

## 🎯 Demo Rápido

### **Como testar em 3 passos:**

1. **Clone e execute:**
```bash
git clone https://github.com/Crisamonsilva/Video-book-Claude.git
cd Video-book-Claude/frontend
npm install && npm run dev
```

2. **Acesse:** http://localhost:3000/auth/login

3. **Use credenciais demo:**
   - Email: `demo@book2video.com`
   - Password: `demo123`

## 🏗️ Arquitetura do Sistema

### Frontend (Next.js 14 + TypeScript)
```
frontend/
├── src/
│   ├── app/                 # App Router Next.js 14
│   │   ├── auth/           # Páginas de autenticação
│   │   ├── dashboard/      # Dashboard principal
│   │   └── upload/         # Sistema de upload em 3 etapas
│   ├── components/         # Componentes reutilizáveis
│   │   ├── ui/            # UI components (Button, Input, etc.)
│   │   ├── auth/          # Componentes de autenticação
│   │   ├── upload/        # Sistema de upload
│   │   └── video/         # Player de vídeo avançado
│   ├── stores/            # Zustand state management
│   ├── contexts/          # React contexts (LanguageContext)
│   └── lib/               # Utilitários e API client
```

### Backend (FastAPI + PostgreSQL)
```
backend/
├── app/
│   ├── api/               # 15+ endpoints REST
│   ├── core/              # Configurações e segurança
│   ├── models/            # Modelos SQLAlchemy
│   ├── services/          # Serviços de IA (GPT-4, ElevenLabs)
│   └── workers/           # Processamento assíncrono
├── alembic/               # Migrações do banco
└── requirements.txt       # Dependências Python
```

## 🛠️ Tecnologias Utilizadas

### **Frontend**
- **Next.js 14** - Framework React com App Router
- **TypeScript** - Tipagem estática 100%
- **Tailwind CSS** - Estilização utilitária + tema escuro
- **Zustand** - Gerenciamento de estado simples e eficaz
- **React Hook Form** - Formulários com validação
- **Axios** - Cliente HTTP com interceptors
- **Jest + Testing Library** - Testes unitários e integração

### **Backend**
- **FastAPI** - Framework Python moderno e rápido
- **PostgreSQL** - Banco de dados relacional
- **Redis** - Cache e filas de processamento
- **SQLAlchemy** - ORM Python com Alembic
- **JWT** - Autenticação stateless
- **Celery** - Processamento assíncrono

### **IA & Processamento**
- **OpenAI GPT-4** - Análise de texto e geração de roteiro
- **ElevenLabs** - Síntese de voz neural
- **FFmpeg** - Processamento de vídeo e áudio
- **Pillow** - Manipulação de imagens

### **DevOps**
- **Docker + Docker Compose** - Containerização
- **Nginx** - Proxy reverso
- **Grafana + Prometheus** - Monitoramento

## 📱 Capturas de Tela

### 🌟 Landing Page - Tema Escuro Completo
- Design moderno e profissional
- Seletor de idioma PT/EN
- Seções: Hero, Features, Testimonials, Pricing

### 🔐 Sistema de Autenticação
- Login com credenciais demo
- Validação em tempo real
- Redirecionamento automático

### 📊 Dashboard Interativo
- Lista de projetos com filtros
- Status de processamento em tempo real
- Visualização grid/lista

### 📤 Upload em 3 Etapas
1. **Seleção de Arquivo**: Drag & drop intuitivo
2. **Configuração**: Título, duração, estilo visual, voz
3. **Processamento**: Review e confirmação

## 🚀 Como Executar

### **Desenvolvimento Rápido (Frontend Only)**

```bash
# Clone o repositório
git clone https://github.com/Crisamonsilva/Video-book-Claude.git
cd Video-book-Claude

# Configure o Frontend
cd frontend
npm install
npm run dev

# Acesse http://localhost:3000
# Login: demo@book2video.com / demo123
```

### **Ambiente Completo (Docker)**

```bash
# Inicie todos os serviços
docker-compose up -d

# Serviços disponíveis:
# - Frontend: http://localhost:3000
# - Backend: http://localhost:8000/docs
# - Grafana: http://localhost:3001
```

## 📋 Fluxo de Uso

### 1. **Faça Login**
- Email: `demo@book2video.com`
- Password: `demo123`

### 2. **Upload do Arquivo**
- Clique em "Novo Projeto"
- Arraste seu arquivo (PDF, TXT, DOC, DOCX, EPUB)
- Máximo: 50MB

### 3. **Configure o Vídeo**
- **Título**: Nome do projeto
- **Duração**: 5-30 minutos
- **Estilo**: Realista, Cartoon, Artístico, Minimalista
- **Voz**: Masculina, Feminina, Neutra

### 4. **Processe e Assista**
- Revise as configurações
- Aguarde 3-5 minutos
- Vídeo pronto no dashboard!

## 🧪 Testes

### **Frontend**
```bash
npm test              # Testes unitários
npm run test:coverage # Cobertura de testes
npm run test:watch    # Modo watch
```

### **Componentes Testados**
- ✅ Button component (variants, loading, disabled)
- ✅ Project store (CRUD operations, mock data)
- ✅ Validation schemas (forms, file upload)

## 📊 Estatísticas do Projeto

- ✅ **10 Agentes Especialistas** desenvolvidos em paralelo
- ✅ **60+ Arquivos** implementados
- ✅ **21,000+ linhas** de código
- ✅ **100% TypeScript** no frontend
- ✅ **Tema Escuro Completo** sem elementos brancos
- ✅ **Sistema Bilíngue** PT/EN funcional
- ✅ **Mock System** para demonstração
- ✅ **Testes Unitários** configurados

## 🔧 Configuração

### **Variáveis de Ambiente**

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

#### Backend (.env)
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/book2video
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=your_openai_key
ELEVENLABS_API_KEY=your_elevenlabs_key
JWT_SECRET_KEY=your_jwt_secret
```

## 🎨 Design System

### **Cores**
- **Primary**: Cyan (400, 500, 600, 700)
- **Background**: Black (#000000) e Gray (800, 900)
- **Text**: White (#FFFFFF) e Gray (300, 400)
- **Accent**: Blue (500, 600) para gradientes

### **Componentes**
- **Button**: 5 variantes (primary, secondary, outline, ghost, danger)
- **Input**: Tema escuro com validação
- **Modal**: Error boundaries integrados
- **Notifications**: Sistema toast + notification center

## 🎯 Roadmap Futuro

- [ ] 🎬 Editor de vídeo integrado
- [ ] 🌍 Mais idiomas de narração
- [ ] 📱 Aplicativo mobile React Native
- [ ] 🔊 Múltiplas vozes por capítulo
- [ ] 🎵 Trilha sonora automática
- [ ] 📊 Analytics avançados
- [ ] 🤖 IA ainda mais avançada

## 🤝 Contribuindo

1. Fork o projeto
2. Crie sua feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja [LICENSE](LICENSE) para detalhes.

## 📞 Contato

- **Desenvolvedor**: Crisamon Silva + Claude AI
- **Email**: crisamosilva@outlook.com  
- **GitHub**: [@Crisamonsilva](https://github.com/Crisamonsilva)
- **Projeto**: [Video-book-Claude](https://github.com/Crisamonsilva/Video-book-Claude)

---

<div align="center">

### 🚀 **Transforme seus livros em vídeos incríveis com IA!**

**⭐ Se este projeto te ajudou, deixe uma estrela!**

![Stars](https://img.shields.io/github/stars/Crisamonsilva/Video-book-Claude?style=social)
![Forks](https://img.shields.io/github/forks/Crisamonsilva/Video-book-Claude?style=social)

</div>