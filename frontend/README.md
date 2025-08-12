# Book2Video Frontend

Modern React/Next.js frontend for the Book2Video AI-powered platform.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📁 Project Structure

```
src/
├── app/                    # Next.js 13+ app directory
│   ├── (auth)/            # Authentication pages
│   ├── dashboard/         # Dashboard pages  
│   ├── projects/          # Project pages
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── auth/             # Authentication components
│   ├── upload/           # File upload components
│   ├── dashboard/        # Dashboard components
│   └── video/            # Video player components
├── lib/                  # Utilities and configurations
├── stores/               # Zustand state management
├── hooks/                # Custom React hooks
├── types/                # TypeScript types
└── utils/                # Utility functions
```

## 🎨 Tech Stack

- **Framework:** Next.js 14 with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State:** Zustand
- **Forms:** React Hook Form
- **HTTP:** Axios
- **UI Components:** Custom components with class-variance-authority
- **Icons:** Lucide React
- **Animations:** Framer Motion

## 🔧 Features

### ✅ Implemented
- Landing page with modern design
- Authentication (login/register)
- File upload with drag & drop
- Project settings and configuration
- Responsive design
- Type-safe API integration
- Form validation
- Error handling
- Loading states

### 🚧 In Progress
- Dashboard with projects list
- Video player component
- Project management
- Settings page
- Profile management

## 🌐 Environment Variables

Create a `.env.local` file:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 📱 Responsive Design

The frontend is built mobile-first with responsive breakpoints:

- **Mobile:** 320px - 768px
- **Tablet:** 768px - 1024px  
- **Desktop:** 1024px+

## 🧪 Testing

```bash
# Run type checking
npm run type-check

# Run linting
npm run lint
```

## 🚀 Deployment

### Docker
```bash
# Build Docker image
docker build -t book2video-frontend .

# Run container
docker run -p 3000:3000 book2video-frontend
```

### Docker Compose
The frontend is included in the main docker-compose.yml file.

## 🎨 UI Components

### Button Component
```tsx
<Button variant="primary" size="lg" loading={true}>
  Submit
</Button>
```

### Input Component
```tsx
<Input 
  label="Email"
  error="Invalid email"
  placeholder="Enter email"
/>
```

### File Upload
```tsx
<FileUpload 
  onUpload={handleUpload}
  loading={uploading}
/>
```

## 📦 Key Dependencies

```json
{
  "next": "14.0.3",
  "react": "18.2.0",
  "typescript": "5.3.2",
  "tailwindcss": "3.3.6",
  "zustand": "4.4.7",
  "react-hook-form": "7.48.2",
  "axios": "1.6.2",
  "lucide-react": "0.294.0"
}
```

## 🔗 API Integration

The frontend connects to the FastAPI backend via:

- **Base URL:** `http://localhost:8000`
- **Authentication:** JWT Bearer tokens
- **File Upload:** Multipart/form-data
- **Error Handling:** Unified error responses

## 📈 Performance

- **Bundle Size:** Optimized with Next.js
- **Images:** Next.js Image optimization
- **Fonts:** Google Fonts with display=swap
- **Caching:** Aggressive caching strategies
- **Loading:** Skeleton screens and loading states

## 🎯 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS/Android)

## 🤝 Contributing

1. Follow TypeScript strict mode
2. Use conventional commits
3. Add proper error handling
4. Include loading states
5. Test responsive design
6. Follow established patterns

## 📄 License

Part of the Book2Video project. See main project LICENSE.