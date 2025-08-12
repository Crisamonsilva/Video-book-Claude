'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import { 
  Upload, 
  FileText, 
  X, 
  AlertCircle, 
  CheckCircle, 
  Loader2,
  BookOpen,
  Clock,
  Palette,
  Mic
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatFileSize } from '@/lib/utils';
import type { ProjectCreateRequest } from '@/types';

interface FileUploadProps {
  onUpload: (file: File, metadata: ProjectCreateRequest) => Promise<void>;
  loading?: boolean;
}

interface FormData {
  title: string;
  description: string;
  target_duration_minutes: number;
  visual_style: string;
  voice_type: string;
}

const VISUAL_STYLES = [
  { value: 'educational', label: 'Educational', description: 'Clean, informative style perfect for learning' },
  { value: 'cinematic', label: 'Cinematic', description: 'Movie-like visuals with dramatic effects' },
  { value: 'minimal', label: 'Minimal', description: 'Simple, clean design focused on content' },
  { value: 'artistic', label: 'Artistic', description: 'Creative, expressive visual interpretation' },
];

const VOICE_TYPES = [
  { value: 'professional', label: 'Professional', description: 'Clear, authoritative narration' },
  { value: 'friendly', label: 'Friendly', description: 'Warm, conversational tone' },
  { value: 'authoritative', label: 'Authoritative', description: 'Commanding, expert delivery' },
  { value: 'warm', label: 'Warm', description: 'Gentle, caring voice' },
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'text/plain': ['.txt'],
  'application/epub+zip': ['.epub'],
};

export function FileUpload({ onUpload, loading = false }: FileUploadProps) {
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<FormData>({
    defaultValues: {
      title: '',
      description: '',
      target_duration_minutes: 3,
      visual_style: 'educational',
      voice_type: 'professional',
    },
  });

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setError(null);
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      if (rejection.errors?.some((e: any) => e.code === 'file-too-large')) {
        setError(`File is too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}.`);
      } else if (rejection.errors?.some((e: any) => e.code === 'file-invalid-type')) {
        setError('File type not supported. Please upload PDF, DOCX, TXT, or EPUB files.');
      } else {
        setError('File upload failed. Please try again.');
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setUploadFile(file);
      
      // Auto-generate title from filename if not set
      if (!watch('title')) {
        const titleFromFile = file.name
          .replace(/\.(pdf|docx|txt|epub)$/i, '')
          .replace(/[_-]/g, ' ')
          .replace(/\b\w/g, l => l.toUpperCase());
        setValue('title', titleFromFile);
      }
    }
  }, [setValue, watch]);

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject,
  } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: MAX_FILE_SIZE,
    maxFiles: 1,
    disabled: loading,
  });

  const removeFile = () => {
    setUploadFile(null);
    setError(null);
  };

  const onSubmit = async (data: FormData) => {
    if (!uploadFile) {
      setError('Please select a file to upload.');
      return;
    }

    try {
      setError(null);
      await onUpload(uploadFile, data);
    } catch (error: any) {
      setError(error.message || 'Upload failed. Please try again.');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* File Upload Area */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-white">
            Upload your book <span className="text-red-400">*</span>
          </label>
          
          {!uploadFile ? (
            <div
              {...getRootProps()}
              className={`
                upload-area border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all
                ${isDragActive && !isDragReject ? 'border-cyan-400 bg-gray-800/30' : ''}
                ${isDragReject ? 'border-red-400 bg-red-900/20' : ''}
                ${!isDragActive ? 'border-gray-600 hover:border-gray-500 hover:bg-gray-800/20' : ''}
                ${loading ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <input {...getInputProps()} />
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center">
                  <Upload className="w-6 h-6 text-gray-400" />
                </div>
                
                <div>
                  <p className="text-lg font-medium text-white">
                    {isDragActive ? 'Drop your book here' : 'Upload your book'}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    Drag & drop or click to browse
                  </p>
                </div>
                
                <div className="text-xs text-gray-500">
                  <p>Supported formats: PDF, DOCX, TXT, EPUB</p>
                  <p>Maximum size: {formatFileSize(MAX_FILE_SIZE)}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-gray-700 rounded-lg p-4 bg-gray-800/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-cyan-800 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{uploadFile.name}</p>
                    <p className="text-sm text-gray-400">{formatFileSize(uploadFile.size)}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={removeFile}
                  disabled={loading}
                  className="text-gray-400 hover:text-red-400"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              {loading && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm text-gray-300 mb-2">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-cyan-600 h-2 rounded-full progress-bar"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-900/20 border border-red-700 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}
        </div>

        {/* Project Details */}
        <div className="space-y-6">
          <h3 className="text-lg font-medium text-white flex items-center">
            <BookOpen className="w-5 h-5 mr-2" />
            Project Details
          </h3>
          
          <div className="grid grid-cols-1 gap-6">
            <Input
              {...register('title', {
                required: 'Title is required',
                minLength: {
                  value: 3,
                  message: 'Title must be at least 3 characters',
                },
              })}
              label="Project Title"
              placeholder="Enter a descriptive title for your video"
              error={errors.title?.message}
              className="bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-400"
            />
            
            <div>
              <label className="block text-sm font-medium text-white mb-1">
                Description (optional)
              </label>
              <textarea
                {...register('description')}
                rows={3}
                className="w-full px-3 py-2 border border-gray-700 bg-gray-800/50 text-white placeholder:text-gray-400 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 resize-none"
                placeholder="Add a brief description of your project..."
              />
            </div>
          </div>
        </div>

        {/* Video Settings */}
        <div className="space-y-6">
          <h3 className="text-lg font-medium text-white flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Video Settings
          </h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Input
                {...register('target_duration_minutes', {
                  required: 'Duration is required',
                  min: {
                    value: 1,
                    message: 'Duration must be at least 1 minute',
                  },
                  max: {
                    value: 30,
                    message: 'Duration cannot exceed 30 minutes',
                  },
                })}
                type="number"
                label="Target Duration"
                helperText="How long should your video be? (1-30 minutes)"
                error={errors.target_duration_minutes?.message}
                className="bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-400"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-white mb-3">
                <Palette className="w-4 h-4 inline mr-1" />
                Visual Style
              </label>
              <div className="space-y-2">
                {VISUAL_STYLES.map((style) => (
                  <label key={style.value} className="flex items-start space-x-3 p-3 border border-gray-700 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 cursor-pointer">
                    <input
                      {...register('visual_style')}
                      type="radio"
                      value={style.value}
                      className="mt-1 text-cyan-600 focus:ring-cyan-500 bg-gray-700 border-gray-600"
                    />
                    <div>
                      <div className="font-medium text-white">{style.label}</div>
                      <div className="text-sm text-gray-400">{style.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-white mb-3">
              <Mic className="w-4 h-4 inline mr-1" />
              Voice Type
            </label>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
              {VOICE_TYPES.map((voice) => (
                <label key={voice.value} className="flex items-start space-x-3 p-3 border border-gray-700 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 cursor-pointer">
                  <input
                    {...register('voice_type')}
                    type="radio"
                    value={voice.value}
                    className="mt-1 text-cyan-600 focus:ring-cyan-500 bg-gray-700 border-gray-600"
                  />
                  <div>
                    <div className="font-medium text-white">{voice.label}</div>
                    <div className="text-sm text-gray-400">{voice.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-6 border-t border-gray-700">
          <Button
            type="submit"
            loading={loading}
            disabled={!uploadFile || loading}
            className="px-8 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Project...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Create Video Project
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}