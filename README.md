# Arise - AI-Powered Educational Platform


## Overview

Arise is a comprehensive AI-powered educational platform designed to enhance teaching and learning experiences. The platform leverages cutting-edge AI technologies to provide tools for teachers, students, and educational institutions, making education more accessible, engaging, and effective.

## Features

### For Teachers
- **AI Presentation Generator**: Create professional presentations from text content or PDF documents
- **Question Paper Generator**: Generate customized question papers with various difficulty levels
- **AI Paper Generator**: Create research papers and academic content
- **PDF Processing**: Extract and analyze content from PDF documents
- **Audio Narration**: Add voice narration to presentations using ElevenLabs integration

### For Students
- **Interactive Learning**: Engage with AI-generated content and presentations
- **Quiz Generation**: Create and take quizzes on various subjects
- **Roadmap Generation**: Get personalized learning roadmaps for different subjects
- **Podcast Generation**: Listen to AI-generated educational podcasts

### Core Technologies
- **Next.js 15**: Modern React framework for server-side rendering and API routes
- **TypeScript**: Type-safe JavaScript for robust code
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **AI Integration**: OpenRouter, Gemini, and other AI models for content generation
- **PDF Processing**: PDF parsing and generation capabilities
- **Presentation Tools**: PowerPoint generation with pptxgenjs
- **Audio Synthesis**: Text-to-speech with ElevenLabs

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- MongoDB database
- API keys for:
  - OpenRouter (for AI content generation)
  - Gemini (for advanced AI features)
  - ElevenLabs (for text-to-speech)
  - Pexels (for image search)
  - Google OAuth credentials (for authentication)

### Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```bash
# AI APIs
ELEVENLABS_API_KEY=your_elevenlabs_key
OPENROUTER_API_KEY=your_openrouter_key
DEEPSEEK_API_KEY=your_deepseek_key
GEMINI_API_KEY=your_gemini_key
PEXELS_API_KEY=your_pexels_key

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# MongoDB Configuration
MONGODB_URI=your_mongodb_connection_string

# Application URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000

# VAPI AI Configuration
NEXT_PUBLIC_VAPI_WEB_TOKEN=your_vapi_token
NEXT_PUBLIC_VAPI_API_KEY=your_vapi_key
NEXT_PUBLIC_VAPI_GENERATE_ASSISTANT_ID=your_vapi_assistant_id
```

⚠️ **Security Notice**: Never commit your `.env.local` file or expose your API keys. The above are just examples. Always use your own secure keys and secrets.

### Installation

1. Clone the repository:
```bash
git clone https://github.com/hemant-i7/Arise.git
cd Arise
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- `/app`: Next.js app directory with pages and API routes
  - `/api`: Backend API endpoints for AI generation, PDF processing, etc.
  - `/teacher`: Teacher-specific features like AI PPT, question paper generation
  - `/auth`: Authentication and user management
- `/components`: Reusable React components
  - `/ui`: UI components like buttons, cards, etc.
- `/public`: Static assets
- `/lib`: Utility functions and shared code
- `/types`: TypeScript type definitions

## Key Components

### AI Presentation Generator
The AI Presentation Generator allows teachers to create professional presentations from text content or PDF documents. It uses AI to analyze content, generate slide structures, and add relevant images.

### PDF Processing
The platform includes robust PDF processing capabilities, allowing users to extract text from PDFs, generate presentations from PDF content, and create question papers based on PDF materials.

### Audio Narration
Using ElevenLabs integration, the platform can generate high-quality audio narration for presentations, making them more accessible and engaging.


## License

This project is licensed under the MIT License - see the LICENSE file for details.






