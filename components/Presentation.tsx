'use client';

import { useState, useEffect, useRef } from 'react';
import { Slide } from "@/app/types";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  RefreshCw,
  Copy,
  FileType,
  Play,
  Pause,
  Volume2,
  VolumeX
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Add JSZip type declaration
declare global {
  interface Window {
    JSZip?: any;
  }
}

interface PresentationProps {
  slides: Slide[];
  onSlideChange?: (index: number) => void;
  isFullScreen?: boolean;
  currentIndex?: number;
  selectedTheme?: string;
  onThemeChange?: (theme: string) => void;
}

export default function Presentation({ slides, onSlideChange, isFullScreen, currentIndex = 0, selectedTheme = "corporate", onThemeChange }: PresentationProps) {
  const [currentSlide, setCurrentSlide] = useState(currentIndex);
  const [searchedImages, setSearchedImages] = useState<Record<number, { url: string; alt: string; attribution?: { photographer: string; photographerUrl: string; source: string; sourceUrl: string }; source?: string; thumbnails?: string[] }>>({});
  const [loading, setLoading] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [localTheme, setLocalTheme] = useState<string>(selectedTheme);
  const [audioState, setAudioState] = useState<{
    isPlaying: boolean;
    currentSlide: number | null;
    audioUrl: string | null;
  }>({
    isPlaying: false,
    currentSlide: null,
    audioUrl: null
  });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sync with parent's currentIndex
  useEffect(() => {
    setCurrentSlide(currentIndex);
  }, [currentIndex]);

  // Update local theme when prop changes
  useEffect(() => {
    setLocalTheme(selectedTheme);
  }, [selectedTheme]);

  // Handle theme change
  const handleThemeChange = (newTheme: string) => {
    setLocalTheme(newTheme);
    onThemeChange?.(newTheme);
  };

  const currentSlideData = slides[currentSlide];
  const canGoBack = currentSlide > 0;
  const canGoForward = currentSlide < slides.length - 1;

  // Define professional presentation themes
  const presentationThemes = {
    corporate: {
      name: "Corporate",
      bgColor: '#ffffff',
      textColor: '#333333',
      accentColor: '#0078d4',
      headerBg: '#f3f3f3',
      fontFamily: "'Segoe UI', sans-serif",
      slideGradient: 'linear-gradient(to bottom, #f9f9f9, #ffffff)',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.05)'
    },
    modern: {
      name: "Modern",
      bgColor: '#f5f5f7',
      textColor: '#1d1d1f',
      accentColor: '#0071e3',
      headerBg: '#ffffff',
      fontFamily: "'SF Pro Display', 'Helvetica Neue', sans-serif",
      slideGradient: 'linear-gradient(to right, #f5f5f7, #fafafa)',
      boxShadow: '0 10px 20px rgba(0, 0, 0, 0.08)'
    },
    dark: {
      name: "Dark",
      bgColor: '#1e1e1e',
      textColor: '#e0e0e0',
      accentColor: '#75ddff',
      headerBg: '#252525',
      fontFamily: "'Roboto', sans-serif",
      slideGradient: 'linear-gradient(to bottom, #252525, #1e1e1e)',
      boxShadow: '0 8px 16px rgba(0, 0, 0, 0.3)'
    },
    colorful: {
      name: "Colorful",
      bgColor: '#ffffff',
      textColor: '#333333',
      accentColor: '#ff5722',
      headerBg: '#ffebee',
      fontFamily: "'Poppins', sans-serif",
      slideGradient: 'linear-gradient(135deg, #fff9c4 0%, #ffffff 100%)',
      boxShadow: '0 6px 12px rgba(255, 87, 34, 0.1)'
    }
  };

  // Get current theme
  const theme = presentationThemes[localTheme as keyof typeof presentationThemes];

  // Function to search for an image for a specific slide
  const searchImageForSlide = async (slideIndex: number) => {
    if (loading[slideIndex]) return;

    try {
      setLoading(prev => ({ ...prev, [slideIndex]: true }));
      setError(null);

      const searchTerm = slides[slideIndex].image;
      console.log(`Searching image for slide ${slideIndex}: "${searchTerm}"`);

      try {
        // Use the image service API which will find the best available image
        const response = await fetch('/api/image-service', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ searchTerm }),
        });

        if (!response.ok) {
          throw new Error('API request failed');
        }

        const data = await response.json();
        console.log(`Image service returned data for slide ${slideIndex}:`, data);

        // Store the image data
        setSearchedImages(prev => ({
          ...prev,
          [slideIndex]: {
            url: data.imageUrl,
            alt: data.alt || searchTerm,
            attribution: data.attribution,
            source: data.source,
            thumbnails: data.thumbnails || []
          }
        }));
      } catch (apiError) {
        console.error('API error, using placeholder:', apiError);
        // If the API fails, fallback to placeholder
        const placeholderUrl = getPlaceholderImageUrl(searchTerm, slideIndex);
        setSearchedImages(prev => ({
          ...prev,
          [slideIndex]: {
            url: placeholderUrl,
            alt: searchTerm,
            source: 'placeholder'
          }
        }));
      }
    } catch (err) {
      console.error('Error searching for image:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(prev => ({ ...prev, [slideIndex]: false }));
    }
  };

  // Load images for all slides when the component mounts or slides change
  useEffect(() => {
    // Check if any slides contain imageUrl values and log them
    if (slides && slides.length > 0) {
      slides.forEach((slide, index) => {
        if (slide.imageUrl) {
          console.log(`Slide ${index + 1} already has an imageUrl:`, slide.imageUrl);
        }
      });
    }
  }, [slides]);

  // Helper function to get placeholder image URL
  const getPlaceholderImageUrl = (term: string, index: number) => {
    // Use theme color for placeholder
    const bgColorHex = theme.bgColor.replace('#', '');
    const textColorHex = theme.textColor.replace('#', '');
    const timestamp = new Date().getTime();

    return `https://placehold.co/800x600/${bgColorHex}/${textColorHex}?text=${encodeURIComponent(term)}&t=${timestamp}`;
  };

  // Function to navigate to previous slide
  const prevSlide = () => {
    if (canGoBack) {
      const newIndex = currentSlide - 1;
      setCurrentSlide(newIndex);
      onSlideChange?.(newIndex);
    }
  };

  // Function to navigate to next slide
  const nextSlide = () => {
    if (canGoForward) {
      const newIndex = currentSlide + 1;
      setCurrentSlide(newIndex);
      onSlideChange?.(newIndex);
    }
  };

  // Function to regenerate the current slide's image
  const refreshCurrentImage = () => {
    searchImageForSlide(currentSlide);
  };

  // Function to handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      prevSlide();
    } else if (e.key === 'ArrowRight') {
      nextSlide();
    } else if (e.key === 'Escape') {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      } else if ((document as any).msExitFullscreen) {
        (document as any).msExitFullscreen();
      }
    } else if (e.key === ' ' || e.key === 'Space') {
      // Toggle audio playback with spacebar
      if (audioState.currentSlide === currentSlide) {
        if (audioState.isPlaying) {
          handleStopAudio();
        } else {
          handlePlaySlide(currentSlideData, currentSlide);
        }
      } else {
        handlePlaySlide(currentSlideData, currentSlide);
      }
    }
  };

  // Function to play audio for a slide
  const handlePlaySlide = async (slide: Slide, slideNumber: number) => {
    try {
      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      // Prepare the text to be read
      const textToRead = `${slide.heading}. ${slide.points.join('. ')}`;

      // Show loading state
      setAudioState({
        isPlaying: false,
        currentSlide: slideNumber,
        audioUrl: null
      });

      // Call the ElevenLabs API
      const response = await fetch('/api/elevenlabs/text-to-speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: textToRead,
          language: 'en' // Default to English
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate audio');
      }

      // Create blob URL from the audio data
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      // Create and configure audio element
      const audio = new Audio(audioUrl);
      audio.onended = () => {
        setAudioState({
          isPlaying: false,
          currentSlide: null,
          audioUrl: null
        });
      };

      audioRef.current = audio;
      audio.play();

      setAudioState({
        isPlaying: true,
        currentSlide: slideNumber,
        audioUrl
      });
    } catch (error) {
      console.error('Error playing slide audio:', error);
      setAudioState({
        isPlaying: false,
        currentSlide: null,
        audioUrl: null
      });
    }
  };

  // Function to stop audio playback
  const handleStopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setAudioState({
        isPlaying: false,
        currentSlide: null,
        audioUrl: null
      });
    }
  };

  // Clean up audio resources when component unmounts
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      if (audioState.audioUrl) {
        URL.revokeObjectURL(audioState.audioUrl);
      }
    };
  }, []);

  // Get placeholder image URL for current slide
  const placeholderUrl = getPlaceholderImageUrl(currentSlideData.image, currentSlide);

  // Get Google search URL for finding more images
  const googleImageUrl = `https://www.google.com/search?q=${encodeURIComponent(currentSlideData.image)}&tbm=isch`;

  // Function to download the presentation as HTML with more realistic PowerPoint styling
  const handleDownloadHTML = () => {
    const currentTheme = presentationThemes[localTheme as keyof typeof presentationThemes];

    // Create a PPT-like structure as HTML with slide templates
    let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Presentation</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Segoe+UI:wght@400;500;700&family=Roboto:wght@400;500;700&family=Poppins:wght@400;500;700&display=swap');
        
        body {
          font-family: ${currentTheme.fontFamily};
          margin: 0;
          padding: 0;
          color: ${currentTheme.textColor};
          background-color: #f0f0f0;
        }
        
        .slide-container {
          width: 1280px;
          height: 720px;
          margin: 2rem auto;
          overflow: hidden;
        }
        
        .slide {
          width: 1280px;
          height: 720px;
          page-break-after: always;
          padding: 0;
          box-sizing: border-box;
          background: ${currentTheme.slideGradient};
          box-shadow: ${currentTheme.boxShadow};
          position: relative;
          overflow: hidden;
        }
        
        .slide-header {
          background-color: ${currentTheme.headerBg};
          padding: 40px 60px 20px;
          position: relative;
        }
        
        .slide-title {
          font-size: 44px;
          margin: 0;
          color: ${currentTheme.accentColor};
          font-weight: 700;
        }
        
        .slide-content {
          display: flex;
          padding: 20px 60px 40px;
          height: calc(100% - 120px);
        }
        
        .slide-points {
          flex: 1;
          padding-right: 40px;
        }
        
        .slide-image {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }
        
        .slide-image img {
          max-width: 100%;
          max-height: 500px;
          border-radius: 4px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        }
        
        .points-list {
          margin: 0;
          padding: 0;
          list-style-type: none;
        }
        
        .points-list li {
          margin-bottom: 24px;
          font-size: 28px;
          line-height: 1.4;
          position: relative;
          padding-left: 40px;
        }
        
        .points-list li:before {
          content: "";
          position: absolute;
          left: 0;
          top: 14px;
          width: 12px;
          height: 12px;
          background-color: ${currentTheme.accentColor};
          border-radius: 50%;
        }
        
        .slide-number {
          position: absolute;
          bottom: 20px;
          right: 20px;
          font-size: 16px;
          color: ${currentTheme.textColor}80;
        }
        
        .footer {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 16px;
          background-color: ${currentTheme.accentColor};
        }
        
        @media print {
          body { background-color: white; }
          .slide-container { margin: 0; }
          .slide {
            page-break-after: always;
            margin: 0;
            box-shadow: none;
          }
        }
      </style>
    </head>
    <body>`;

    slides.forEach((slide, index) => {
      // Use generated images if available, otherwise use placeholders
      const imageUrl = searchedImages[index]?.url || getPlaceholderImageUrl(slide.image, index);

      html += `
      <div class="slide-container">
        <div class="slide">
          <div class="slide-header">
            <h1 class="slide-title">${slide.heading}</h1>
          </div>
          <div class="slide-content">
            <div class="slide-points">
              <ul class="points-list">`;

      slide.points.forEach(point => {
        html += `<li>${point}</li>`;
      });

      html += `
              </ul>
            </div>
            <div className="slide-image">
              <img src="${imageUrl}" alt="${slide.image}">
            </div>
          </div>
          <div class="slide-number">Slide ${index + 1} / ${slides.length}</div>
          <div class="footer"></div>
        </div>
      </div>`;
    });

    html += '</body></html>';

    // Create a Blob with the HTML content
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    // Create a download link and trigger it
    const a = document.createElement('a');
    a.href = url;
    a.download = 'presentation.html';
    document.body.appendChild(a);
    a.click();

    // Clean up
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  // Function to download presentation as PPTX data using client-side approach
  const handleDownloadPPTX = () => {
    const currentTheme = presentationThemes[localTheme as keyof typeof presentationThemes];

    // Create PowerPoint-compatible HTML format
    let html = `
    <!DOCTYPE html>
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns:m="http://schemas.microsoft.com/office/omml/2004/12/core"
          xmlns:mv="http://macVmlSchemaUri" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta http-equiv=Content-Type content="text/html; charset=utf-8">
      <meta name=ProgId content=PowerPoint.Slide>
      <meta name=Generator content="Microsoft PowerPoint">
      <style>
        /* PowerPoint compatible styling */
        body { margin: 0; padding: 0; }
        div.Section1 { page: Section1; }
        div.slide { page-break-after: always; }
        h1 { font-size: 36pt; margin: 0; padding: 0; }
        ul { margin-top: 20pt; }
        li { font-size: 24pt; margin-bottom: 10pt; }
        img { max-width: 400px; max-height: 300px; }
        .instructions { color: #666; font-style: italic; }
      </style>
    </head>
    <body>
      <div class="instructions">
        <p>To convert to PowerPoint:</p>
        <ol>
          <li>Open in Microsoft Word</li>
          <li>Go to File > Save As</li>
          <li>Select PowerPoint format (.pptx)</li>
        </ol>
      </div>
      
      ${slides.map((slide, index) => {
      const imageUrl = searchedImages[index]?.url || getPlaceholderImageUrl(slide.image, index);
      return `
        <div class="slide">
          <h1>${slide.heading}</h1>
          <ul>
            ${slide.points.map(point => `<li>${point}</li>`).join('')}
          </ul>
          <img src="${imageUrl}" alt="${slide.image}">
        </div>
        `;
    }).join('')}
    </body>
    </html>
    `;

    // Create a Blob with the HTML content
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    // Create a download link and trigger it
    const a = document.createElement('a');
    a.href = url;
    a.download = 'presentation_for_powerpoint.html';
    document.body.appendChild(a);
    a.click();

    // Clean up
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  // Add keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        prevSlide();
      } else if (e.key === 'ArrowRight') {
        nextSlide();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentSlide]); // Add dependencies as needed

  return (
    <div
      className={`w-full mx-auto presentation-container ${isFullScreen ? 'h-screen' : 'h-full'
        }`}
      tabIndex={0}
    >
      {!isFullScreen && (
        <div className="mb-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Presentation Preview</h2>
          <div className="flex gap-2">
            <select
              value={localTheme}
              onChange={(e) => handleThemeChange(e.target.value)}
              className="px-2 py-1 border rounded text-sm"
            >
              {Object.entries(presentationThemes).map(([key, theme]) => (
                <option key={key} value={key}>{theme.name}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <Card
        className={`border presentation-preview presentation-slide ${isFullScreen
          ? 'w-full h-full border-0 rounded-none shadow-none'
          : 'shadow-lg aspect-video'
        }`}
        style={{
          backgroundColor: theme.bgColor,
          fontFamily: theme.fontFamily,
          background: theme.slideGradient,
          boxShadow: isFullScreen ? 'none' : theme.boxShadow
        }}
      >
        <CardHeader
          style={{
            backgroundColor: theme.headerBg,
            padding: isFullScreen ? '4vh 6vw 3vh' : '2rem 2.5rem 1.5rem'
          }}
        >
          <CardTitle
            className={`${isFullScreen ? 'text-[5vh]' : 'text-3xl'} leading-tight`}
            style={{ color: theme.accentColor, fontWeight: 700 }}
          >
            {currentSlideData.heading}
          </CardTitle>
        </CardHeader>

        <CardContent
          className={`flex-1 p-6 ${isFullScreen ? 'p-[4vh]' : 'p-6'}`}
        >
          <div className={`grid grid-cols-2 gap-8 h-full`}>
            <div className="flex flex-col justify-center">
              <h3
                className={`font-medium mb-[2vh] ${isFullScreen ? 'text-[3vh]' : 'text-xl'}`}
                style={{ color: theme.textColor }}
              >
                Key Points
              </h3>
              <ul
                className={`space-y-[2vh] pl-0 ${isFullScreen ? 'max-h-[70vh]' : ''}`}
                style={{ color: theme.textColor }}
              >
                {currentSlideData.points.map((point, index) => (
                  <li
                    key={index}
                    className="flex items-start"
                    style={{
                      fontSize: isFullScreen ? 'calc(2vh + 0.5vw)' : '1.1rem',
                      lineHeight: 1.5
                    }}
                  >
                    <div
                      className={`mr-3 mt-2 flex-shrink-0 ${isFullScreen ? 'w-[1vh] h-[1vh]' : 'w-2 h-2'} rounded-full`}
                      style={{ backgroundColor: theme.accentColor }}
                    />
                    <span className="flex-1">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-center h-full">
              {currentSlideData.imageUrl ? (
                <div className="relative w-full h-full flex items-center justify-center p-4">
                  <img
                    src={currentSlideData.imageUrl}
                    alt={currentSlideData.image || "Slide illustration"}
                    className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                    style={{
                      width: 'auto',
                      height: isFullScreen ? '70vh' : '100%'
                    }}
                    onError={(e) => {
                      console.error(`Error loading image: ${currentSlideData.imageUrl}`);
                      const target = e.target as HTMLImageElement;
                      target.onerror = null;
                      target.src = getPlaceholderImageUrl(currentSlideData.image, currentSlide);
                    }}
                  />
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
                  <div className="text-gray-400 text-sm">
                    {currentSlideData.image ? (
                      <p>Looking for image: "{currentSlideData.image}"</p>
                    ) : (
                      <p>No image specified</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>

        {!isFullScreen && (
          <>
            <div
              className="h-2 w-full"
              style={{ backgroundColor: theme.accentColor }}
            />

            <CardFooter
              className="p-6 flex justify-between items-center"
              style={{ backgroundColor: theme.headerBg }}
            >
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={prevSlide}
                  disabled={!canGoBack}
                  className="gap-1"
                  style={canGoBack ? { borderColor: theme.accentColor, color: theme.accentColor } : {}}
                >
                  <ChevronLeft size={16} /> Previous
                </Button>
                <Button
                  variant="outline"
                  onClick={nextSlide}
                  disabled={!canGoForward}
                  className="gap-1"
                  style={canGoForward ? { borderColor: theme.accentColor, color: theme.accentColor } : {}}
                >
                  Next <ChevronRight size={16} />
                </Button>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-sm" style={{ color: theme.textColor }}>
                  Slide {currentSlide + 1} of {slides.length}
                </div>
                <div className="flex gap-2">
                  {slides.map((_, index) => (
                    <button
                      key={index}
                      className={`w-3 h-3 rounded-full transition-all duration-200 ${index === currentSlide
                        ? "scale-125"
                        : "opacity-60 hover:opacity-100"
                        }`}
                      style={{
                        backgroundColor: index === currentSlide
                          ? theme.accentColor
                          : `${theme.accentColor}80`
                      }}
                      onClick={() => setCurrentSlide(index)}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
} 