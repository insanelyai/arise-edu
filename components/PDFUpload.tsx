'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Loader2, Upload, FileText, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Flag to indicate if client-side PDF extraction is available
let clientPdfExtractionAvailable = false;
// Optional: Store the promise to avoid multiple concurrent loads
let pdfJsLoadPromise: Promise<any> | null = null;

// Check for PDF.js availability without importing it directly
// This will be lazily loaded only when needed
const checkPdfJsAvailability = async (): Promise<boolean> => {
  if (typeof window === 'undefined') return false;
  if (clientPdfExtractionAvailable) return true;

  try {
    if (!pdfJsLoadPromise) {
      pdfJsLoadPromise = (async () => {
        try {
          // We'll use a CDN version if available, which avoids dependency issues
          const pdfJsUrl = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
          const workerUrl = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
          
          // Create a script element
          const script = document.createElement('script');
          script.src = pdfJsUrl;
          script.async = true;
          
          // Wait for it to load
          await new Promise<void>((resolve, reject) => {
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Failed to load PDF.js"));
            document.head.appendChild(script);
          });
          
          // Set up the worker
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
            return window.pdfjsLib;
          }
          
          throw new Error("PDF.js loaded but pdfjsLib not found");
        } catch (error) {
          console.error("Error loading PDF.js from CDN:", error);
          pdfJsLoadPromise = null;
          return null;
        }
      })();
    }
    
    const pdfJs = await pdfJsLoadPromise;
    clientPdfExtractionAvailable = !!pdfJs;
    return clientPdfExtractionAvailable;
  } catch (error) {
    console.error("Error checking PDF.js availability:", error);
    return false;
  }
};

// Add TypeScript declaration for PDFJS on window
declare global {
  interface Window {
    pdfjsLib?: any;
  }
}

// Function to extract text directly from PDF in browser
const extractTextFromPdfClient = async (file: File): Promise<string> => {
  try {
    const isPdfJsAvailable = await checkPdfJsAvailability();
    if (!isPdfJsAvailable || !window.pdfjsLib) {
      throw new Error('PDF.js is not available for client-side extraction');
    }
    
    const pdfJs = window.pdfjsLib;
    
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfJs.getDocument({ data: arrayBuffer });
    const pdfDocument = await loadingTask.promise;
    
    let fullText = '';
    
    // Get total number of pages
    const numPages = pdfDocument.numPages;
    
    // Extract text from each page
    for (let i = 1; i <= numPages; i++) {
      const page = await pdfDocument.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      
      fullText += `Page ${i}\n${pageText}\n\n`;
    }
    
    return fullText;
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

interface PDFUploadProps {
  onTextExtracted: (text: string) => void;
  onError: (error: string) => void;
}

export default function PDFUpload({ onTextExtracted, onError }: PDFUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: string } | null>(null);
  const [progress, setProgress] = useState(0);
  const [extractionAttempts, setExtractionAttempts] = useState(0);
  const [extractionFailed, setExtractionFailed] = useState(false);
  
  // Preload PDF.js in the background
  useEffect(() => {
    // Only load in client
    if (typeof window !== 'undefined') {
      checkPdfJsAvailability().catch(console.error);
    }
  }, []);
  
  // Format file size for display
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' bytes';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };
  
  // Add simulated progress function
  const simulateProgress = () => {
    setProgress(0);
    // Start at 10% immediately
    setTimeout(() => setProgress(10), 100);
    // Go to 30% after 1 second
    setTimeout(() => setProgress(30), 1000);
    // Go to 50% after 3 seconds
    setTimeout(() => setProgress(50), 3000);
    // Go to 70% after 6 seconds
    setTimeout(() => setProgress(70), 6000);
    // Stay at 70% until complete
  };
  
  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    validateAndSetFile(selectedFile);
  };
  
  // Validate PDF file and set it if valid
  const validateAndSetFile = (selectedFile: File | null | undefined) => {
    // Reset states
    setExtractionFailed(false);
    setExtractionAttempts(0);
    
    if (!selectedFile) {
      setFile(null);
      setFileInfo(null);
      return;
    }
    
    // Basic validation
    if (!selectedFile.type.includes('pdf') && !selectedFile.name.toLowerCase().endsWith('.pdf')) {
      onError('Please select a valid PDF file');
      return;
    }
    
    // Size validation (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > maxSize) {
      onError(`File size exceeds the 10MB limit (${formatFileSize(selectedFile.size)})`);
      return;
    }
    
    if (selectedFile.size === 0) {
      onError('The selected file is empty. Please choose a valid PDF.');
      return;
    }
    
    setFile(selectedFile);
    setFileInfo({
      name: selectedFile.name,
      size: formatFileSize(selectedFile.size)
    });
  };
  
  // Handle drag and drop
  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  
  // Extract text from PDF
  const handleExtractText = async () => {
    if (!file) return;
    
    // Reset the extraction failed state if we're trying again
    setExtractionFailed(false);
    
    // Increment attempts counter
    setExtractionAttempts(prev => prev + 1);
    
    setIsUploading(true);
    setProgress(0);
    simulateProgress();
    
    try {
      // Use client-side extraction only
      console.log('Using client-side PDF extraction');
      setProgress(20);
      
      // First check if PDF.js is available
      const isPdfJsAvailable = await checkPdfJsAvailability();
      if (!isPdfJsAvailable) {
        throw new Error('PDF.js is not available. Try using a different browser or ensure JavaScript is enabled.');
      }
      
      setProgress(30);
      const text = await extractTextFromPdfClient(file);
      setProgress(100);
      
      if (!text || text.trim().length === 0) {
        throw new Error('No text was extracted from the PDF. The file might contain only images or be encrypted.');
      }
      
      onTextExtracted(text);
      
    } catch (error) {
      console.error('Error extracting text from PDF:', error);
      setProgress(0);
      setExtractionFailed(true);
      onError(`Failed to extract text: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      // If we're successful, we'll keep the progress at 100%
      // Otherwise, reset it after a short delay to show the error state
      if (progress < 100) {
        setTimeout(() => setProgress(0), 500);
      }
      setIsUploading(false);
    }
  };
  
  const resetExtraction = () => {
    setExtractionAttempts(0);
    setExtractionFailed(false);
    setProgress(0);
  };
  
  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-center w-full">
            <label 
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/40 hover:bg-muted/60"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {fileInfo ? (
                  <div className="flex flex-col items-center text-center">
                    <FileText className="w-8 h-8 mb-2 text-primary" />
                    <p className="mb-1 text-sm text-muted-foreground">
                      <span className="font-semibold">{fileInfo.name}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{fileInfo.size}</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center">
                    <Upload className="w-8 h-8 mb-2 text-gray-400" />
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500">PDF files only (max 10MB)</p>
                  </div>
                )}
              </div>
              <input 
                type="file" 
                accept=".pdf" 
                className="hidden" 
                onChange={handleFileChange} 
                disabled={isUploading}
              />
            </label>
          </div>
          
          {extractionFailed ? (
            <Alert className="bg-red-50 border-red-200">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                Failed to extract text from PDF. This may be because:
                <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">
                  <li>The PDF is password protected or encrypted</li>
                  <li>The PDF contains only scanned images with no text</li>
                  <li>Your browser doesn't fully support PDF.js</li>
                </ul>
                <div className="mt-3">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={resetExtraction}
                    className="mr-2"
                  >
                    Try Again
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setFile(null)}
                  >
                    Choose Different PDF
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          ) : (
            <>
              {isUploading && progress > 0 && (
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              )}
              
              <Button 
                onClick={handleExtractText} 
                disabled={!file || isUploading} 
                className="w-full"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 
                    {progress > 0 ? `Extracting (${progress}%)...` : 'Extracting Text...'}
                  </>
                ) : (
                  `Extract Text${extractionAttempts > 0 ? ' (Try Again)' : ''}`
                )}
              </Button>
              
              {isUploading && (
                <Alert>
                  <AlertDescription>
                    Processing PDF... this may take a moment.
                  </AlertDescription>
                </Alert>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
} 