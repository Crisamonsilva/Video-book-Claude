'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'pt' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Traduções
const translations = {
  pt: {
    // Header
    'nav.features': 'Recursos',
    'nav.pricing': 'Preços',
    'nav.testimonials': 'Avaliações',
    'nav.signIn': 'Entrar',
    'nav.getStarted': 'Começar',
    
    // Hero Section
    'hero.powered': 'Powered by OpenAI GPT-4 & ElevenLabs',
    'hero.title1': 'Transforme',
    'hero.title2': 'Livros em Vídeos',
    'hero.title3': 'com IA',
    'hero.subtitle': 'Envie qualquer livro e obtenha um vídeo profissional com cenas, narração e visuais gerados por IA. Perfeito para educação, criação de conteúdo e storytelling.',
    'hero.createVideos': 'Criar Vídeos Agora',
    'hero.watchDemo': 'Ver Demo',
    
    // Stats
    'stats.videosGenerated': 'Vídeos Gerados',
    'stats.happyUsers': 'Usuários Felizes',
    'stats.processingTime': 'Tempo de Processamento',
    'stats.successRate': 'Taxa de Sucesso',
    
    // Features
    'features.title': 'Como o Book2Video Funciona',
    'features.subtitle': 'Nossa plataforma com IA torna simples criar vídeos profissionais a partir de qualquer livro.',
    'features.upload.title': 'Envie Qualquer Livro',
    'features.upload.description': 'Arquivos PDF, DOCX, TXT até 50MB. Nossa IA extrai e analisa o conteúdo automaticamente.',
    'features.ai.title': 'Processamento com IA',
    'features.ai.description': 'OpenAI GPT-4 cria cenas envolventes enquanto ElevenLabs gera narração profissional.',
    'features.video.title': 'Vídeos Profissionais',
    'features.video.description': 'Obtenha vídeos de alta qualidade com imagens, narração e transições cinemáticas sincronizadas.',
    
    // Testimonials
    'testimonials.title': 'Amado por Criadores no Mundo Todo',
    'testimonials.subtitle': 'Veja o que nossos usuários estão dizendo sobre o Book2Video',
    'testimonials.user1.name': 'Ana Silva',
    'testimonials.user1.role': 'Professora do Ensino Fundamental',
    'testimonials.user1.content': 'Book2Video transformou como eu ensino. Meus alunos estão 40% mais engajados com as aulas em vídeo.',
    'testimonials.user2.name': 'Carlos Eduardo',
    'testimonials.user2.role': 'Criador de Conteúdo',
    'testimonials.user2.content': 'Agora posso criar resumos profissionais de livros em minutos ao invés de horas. Revolucionário!',
    'testimonials.user3.name': 'Dra. Marina Santos',
    'testimonials.user3.role': 'Professora Universitária',
    'testimonials.user3.content': 'Perfeito para tornar conteúdo acadêmico complexo acessível. Minhas taxas de conclusão melhoraram 60%.',
    
    // Pricing
    'pricing.title': 'Preços Simples e Transparentes',
    'pricing.subtitle': 'Comece grátis, faça upgrade conforme cresce',
    'pricing.free': 'Grátis',
    'pricing.pro': 'Pro',
    'pricing.enterprise': 'Enterprise',
    'pricing.mostPopular': 'Mais Popular',
    'pricing.free.videos': '3 vídeos por mês',
    'pricing.free.duration': 'Até 5 minutos por vídeo',
    'pricing.free.processing': 'Processamento básico de IA',
    'pricing.free.quality': 'Qualidade 720p',
    'pricing.free.button': 'Começar Grátis',
    'pricing.pro.videos': '25 vídeos por mês',
    'pricing.pro.duration': 'Até 15 minutos por vídeo',
    'pricing.pro.processing': 'Processamento avançado de IA',
    'pricing.pro.quality': 'Qualidade HD 1080p',
    'pricing.pro.priority': 'Processamento prioritário',
    'pricing.pro.button': 'Teste Pro',
    'pricing.enterprise.videos': 'Vídeos ilimitados',
    'pricing.enterprise.duration': 'Até 60 minutos por vídeo',
    'pricing.enterprise.processing': 'Processamento premium de IA',
    'pricing.enterprise.quality': 'Qualidade 4K',
    'pricing.enterprise.api': 'Acesso à API',
    'pricing.enterprise.branding': 'Marca personalizada',
    'pricing.enterprise.button': 'Contatar Vendas',
    
    // CTA
    'cta.title': 'Pronto para Transformar Seus Livros?',
    'cta.subtitle': 'Junte-se a milhares de criadores, educadores e contadores de histórias usando o Book2Video.',
    'cta.startFree': 'Comece Grátis Hoje',
    'cta.scheduleDemo': 'Agendar Demo',
    
    // Footer
    'footer.description': 'Transforme qualquer livro em vídeos profissionais com tecnologia de IA.',
    'footer.product': 'Produto',
    'footer.features': 'Recursos',
    'footer.pricing': 'Preços',
    'footer.api': 'API',
    'footer.integration': 'Integração',
    'footer.company': 'Empresa',
    'footer.about': 'Sobre',
    'footer.blog': 'Blog',
    'footer.careers': 'Carreiras',
    'footer.contact': 'Contato',
    'footer.support': 'Suporte',
    'footer.documentation': 'Documentação',
    'footer.helpCenter': 'Central de Ajuda',
    'footer.privacy': 'Política de Privacidade',
    'footer.terms': 'Termos de Serviço',
    'footer.rights': '© 2024 Book2Video. Todos os direitos reservados.',
    
    // Auth
    'auth.welcomeBack': 'Bem-vindo de volta',
    'auth.signInAccount': 'Entre na sua conta Book2Video',
    'auth.createAccount': 'Criar conta',
    'auth.startJourney': 'Comece sua jornada com o Book2Video hoje',
    'auth.email': 'Email',
    'auth.password': 'Senha',
    'auth.confirmPassword': 'Confirmar Senha',
    'auth.fullName': 'Nome Completo',
    'auth.rememberMe': 'Lembrar de mim',
    'auth.forgotPassword': 'Esqueceu a senha?',
    'auth.signIn': 'Entrar',
    'auth.signUp': 'Cadastrar',
    'auth.signingIn': 'Entrando...',
    'auth.creatingAccount': 'Criando conta...',
    'auth.orContinue': 'Ou continue com',
    'auth.google': 'Google',
    'auth.github': 'GitHub',
    'auth.noAccount': 'Não tem uma conta?',
    'auth.signUpFree': 'Cadastre-se gratuitamente',
    'auth.haveAccount': 'Já tem uma conta?',
    'auth.agreeTerms': 'Concordo com os',
    'auth.termsOfService': 'Termos de Serviço',
    'auth.and': 'e',
    'auth.privacyPolicy': 'Política de Privacidade',
    
    // Upload
    'upload.title': 'Envie seu livro',
    'upload.required': '*',
    'upload.dropHere': 'Solte seu livro aqui',
    'upload.uploadBook': 'Enviar seu livro',
    'upload.dragDrop': 'Arraste e solte ou clique para navegar',
    'upload.supportedFormats': 'Formatos suportados: PDF, DOCX, TXT, EPUB',
    'upload.maxSize': 'Tamanho máximo: 50MB',
    'upload.uploading': 'Enviando...',
    'upload.projectDetails': 'Detalhes do Projeto',
    'upload.projectTitle': 'Título do Projeto',
    'upload.description': 'Descrição (opcional)',
    'upload.descriptionPlaceholder': 'Adicione uma breve descrição do seu projeto...',
    'upload.videoSettings': 'Configurações do Vídeo',
    'upload.targetDuration': 'Duração Desejada',
    'upload.durationHelper': 'Quanto tempo deve ter seu vídeo? (1-30 minutos)',
    'upload.visualStyle': 'Estilo Visual',
    'upload.voiceType': 'Tipo de Voz',
    'upload.style.educational': 'Educacional',
    'upload.style.educational.desc': 'Estilo limpo e informativo, perfeito para aprendizado',
    'upload.style.cinematic': 'Cinematográfico',
    'upload.style.cinematic.desc': 'Visuais cinematográficos com efeitos dramáticos',
    'upload.style.minimal': 'Minimalista',
    'upload.style.minimal.desc': 'Design simples e limpo focado no conteúdo',
    'upload.style.artistic': 'Artístico',
    'upload.style.artistic.desc': 'Interpretação visual criativa e expressiva',
    'upload.voice.professional': 'Profissional',
    'upload.voice.professional.desc': 'Narração clara e autoritativa',
    'upload.voice.friendly': 'Amigável',
    'upload.voice.friendly.desc': 'Tom caloroso e conversacional',
    'upload.voice.authoritative': 'Autoritativo',
    'upload.voice.authoritative.desc': 'Entrega comandante e especialista',
    'upload.voice.warm': 'Caloroso',
    'upload.voice.warm.desc': 'Voz gentil e carinhosa',
    'upload.creatingProject': 'Criando Projeto...',
    'upload.createProject': 'Criar Projeto de Vídeo',
  },
  en: {
    // Header
    'nav.features': 'Features',
    'nav.pricing': 'Pricing',
    'nav.testimonials': 'Reviews',
    'nav.signIn': 'Sign In',
    'nav.getStarted': 'Get Started',
    
    // Hero Section
    'hero.powered': 'Powered by OpenAI GPT-4 & ElevenLabs',
    'hero.title1': 'Transform',
    'hero.title2': 'Books into Videos',
    'hero.title3': 'with AI',
    'hero.subtitle': 'Upload any book and get a professional video with AI-generated scenes, narration, and visuals. Perfect for education, content creation, and storytelling.',
    'hero.createVideos': 'Start Creating Videos',
    'hero.watchDemo': 'Watch Demo',
    
    // Stats
    'stats.videosGenerated': 'Videos Generated',
    'stats.happyUsers': 'Happy Users',
    'stats.processingTime': 'Processing Time',
    'stats.successRate': 'Success Rate',
    
    // Features
    'features.title': 'How Book2Video Works',
    'features.subtitle': 'Our AI-powered platform makes it simple to create professional videos from any book.',
    'features.upload.title': 'Upload Any Book',
    'features.upload.description': 'PDF, DOCX, TXT files up to 50MB. Our AI extracts and analyzes the content automatically.',
    'features.ai.title': 'AI-Powered Processing',
    'features.ai.description': 'OpenAI GPT-4 creates compelling scenes while ElevenLabs generates professional narration.',
    'features.video.title': 'Professional Videos',
    'features.video.description': 'Get high-quality videos with synchronized images, narration, and cinematic transitions.',
    
    // Testimonials
    'testimonials.title': 'Loved by Creators Worldwide',
    'testimonials.subtitle': 'See what our users are saying about Book2Video',
    'testimonials.user1.name': 'Sarah Johnson',
    'testimonials.user1.role': 'Elementary Teacher',
    'testimonials.user1.content': 'Book2Video transformed how I teach. My students are 40% more engaged with video lessons.',
    'testimonials.user2.name': 'Marcus Chen',
    'testimonials.user2.role': 'Content Creator',
    'testimonials.user2.content': 'I can now create professional book summaries in minutes instead of hours. Game changer!',
    'testimonials.user3.name': 'Dr. Emily Ross',
    'testimonials.user3.role': 'University Professor',
    'testimonials.user3.content': 'Perfect for making complex academic content accessible. My lecture completion rates improved by 60%.',
    
    // Pricing
    'pricing.title': 'Simple, Transparent Pricing',
    'pricing.subtitle': 'Start free, upgrade as you grow',
    'pricing.free': 'Free',
    'pricing.pro': 'Pro',
    'pricing.enterprise': 'Enterprise',
    'pricing.mostPopular': 'Most Popular',
    'pricing.free.videos': '3 videos per month',
    'pricing.free.duration': 'Up to 5 minutes per video',
    'pricing.free.processing': 'Basic AI processing',
    'pricing.free.quality': '720p quality',
    'pricing.free.button': 'Get Started Free',
    'pricing.pro.videos': '25 videos per month',
    'pricing.pro.duration': 'Up to 15 minutes per video',
    'pricing.pro.processing': 'Advanced AI processing',
    'pricing.pro.quality': '1080p HD quality',
    'pricing.pro.priority': 'Priority processing',
    'pricing.pro.button': 'Start Pro Trial',
    'pricing.enterprise.videos': 'Unlimited videos',
    'pricing.enterprise.duration': 'Up to 60 minutes per video',
    'pricing.enterprise.processing': 'Premium AI processing',
    'pricing.enterprise.quality': '4K quality',
    'pricing.enterprise.api': 'API access',
    'pricing.enterprise.branding': 'Custom branding',
    'pricing.enterprise.button': 'Contact Sales',
    
    // CTA
    'cta.title': 'Ready to Transform Your Books?',
    'cta.subtitle': 'Join thousands of creators, educators, and storytellers using Book2Video.',
    'cta.startFree': 'Start Free Today',
    'cta.scheduleDemo': 'Schedule Demo',
    
    // Footer
    'footer.description': 'Transform any book into professional videos with AI-powered technology.',
    'footer.product': 'Product',
    'footer.features': 'Features',
    'footer.pricing': 'Pricing',
    'footer.api': 'API',
    'footer.integration': 'Integration',
    'footer.company': 'Company',
    'footer.about': 'About',
    'footer.blog': 'Blog',
    'footer.careers': 'Careers',
    'footer.contact': 'Contact',
    'footer.support': 'Support',
    'footer.documentation': 'Documentation',
    'footer.helpCenter': 'Help Center',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    'footer.rights': '© 2024 Book2Video. All rights reserved.',
    
    // Auth
    'auth.welcomeBack': 'Welcome back',
    'auth.signInAccount': 'Sign in to your Book2Video account',
    'auth.createAccount': 'Create account',
    'auth.startJourney': 'Start your Book2Video journey today',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.confirmPassword': 'Confirm Password',
    'auth.fullName': 'Full Name',
    'auth.rememberMe': 'Remember me',
    'auth.forgotPassword': 'Forgot password?',
    'auth.signIn': 'Sign in',
    'auth.signUp': 'Sign up',
    'auth.signingIn': 'Signing in...',
    'auth.creatingAccount': 'Creating account...',
    'auth.orContinue': 'Or continue with',
    'auth.google': 'Google',
    'auth.github': 'GitHub',
    'auth.noAccount': "Don't have an account?",
    'auth.signUpFree': 'Sign up for free',
    'auth.haveAccount': 'Already have an account?',
    'auth.agreeTerms': 'I agree to the',
    'auth.termsOfService': 'Terms of Service',
    'auth.and': 'and',
    'auth.privacyPolicy': 'Privacy Policy',
    
    // Upload
    'upload.title': 'Upload your book',
    'upload.required': '*',
    'upload.dropHere': 'Drop your book here',
    'upload.uploadBook': 'Upload your book',
    'upload.dragDrop': 'Drag & drop or click to browse',
    'upload.supportedFormats': 'Supported formats: PDF, DOCX, TXT, EPUB',
    'upload.maxSize': 'Maximum size: 50MB',
    'upload.uploading': 'Uploading...',
    'upload.projectDetails': 'Project Details',
    'upload.projectTitle': 'Project Title',
    'upload.description': 'Description (optional)',
    'upload.descriptionPlaceholder': 'Add a brief description of your project...',
    'upload.videoSettings': 'Video Settings',
    'upload.targetDuration': 'Target Duration',
    'upload.durationHelper': 'How long should your video be? (1-30 minutes)',
    'upload.visualStyle': 'Visual Style',
    'upload.voiceType': 'Voice Type',
    'upload.style.educational': 'Educational',
    'upload.style.educational.desc': 'Clean, informative style perfect for learning',
    'upload.style.cinematic': 'Cinematic',
    'upload.style.cinematic.desc': 'Movie-like visuals with dramatic effects',
    'upload.style.minimal': 'Minimal',
    'upload.style.minimal.desc': 'Simple, clean design focused on content',
    'upload.style.artistic': 'Artistic',
    'upload.style.artistic.desc': 'Creative, expressive visual interpretation',
    'upload.voice.professional': 'Professional',
    'upload.voice.professional.desc': 'Clear, authoritative narration',
    'upload.voice.friendly': 'Friendly',
    'upload.voice.friendly.desc': 'Warm, conversational tone',
    'upload.voice.authoritative': 'Authoritative',
    'upload.voice.authoritative.desc': 'Commanding, expert delivery',
    'upload.voice.warm': 'Warm',
    'upload.voice.warm.desc': 'Gentle, caring voice',
    'upload.creatingProject': 'Creating Project...',
    'upload.createProject': 'Create Video Project',
  }
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('pt');

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}