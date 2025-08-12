'use client';

import React from 'react';
import { Video } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-purple-600 to-blue-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative z-10 flex flex-col justify-center px-12 text-white">
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <Video className="w-7 h-7" />
              </div>
              <span className="text-2xl font-bold">Book2Video</span>
            </div>
            <h1 className="text-4xl font-bold leading-tight mb-4">
              Transform Books into
              <br />
              Professional Videos
            </h1>
            <p className="text-lg text-blue-100 leading-relaxed">
              Join thousands of creators, educators, and storytellers using AI to convert 
              books into engaging video content with narration and visuals.
            </p>
          </div>
          
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <span className="text-sm font-semibold">AI</span>
              </div>
              <div>
                <div className="font-semibold">AI-Powered Processing</div>
                <div className="text-blue-200 text-sm">OpenAI GPT-4 + ElevenLabs integration</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <span className="text-sm font-semibold">3m</span>
              </div>
              <div>
                <div className="font-semibold">Fast Processing</div>
                <div className="text-blue-200 text-sm">Average 3.5 minutes per video</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <span className="text-sm font-semibold">HD</span>
              </div>
              <div>
                <div className="font-semibold">Professional Quality</div>
                <div className="text-blue-200 text-sm">1080p videos with synchronized audio</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-20 right-20 w-32 h-32 bg-white/10 rounded-full backdrop-blur-sm"></div>
        <div className="absolute bottom-20 right-32 w-24 h-24 bg-white/5 rounded-full backdrop-blur-sm"></div>
        <div className="absolute top-1/2 right-12 w-16 h-16 bg-white/10 rounded-full backdrop-blur-sm"></div>
      </div>
      
      {/* Right side - Auth form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile header */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Video className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-900">Book2Video</span>
            </div>
          </div>
          
          {children}
        </div>
      </div>
    </div>
  );
}