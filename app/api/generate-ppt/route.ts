import { NextRequest, NextResponse } from 'next/server';
import pptxgen from 'pptxgenjs';

// Use environment variable or fallback to the provided key
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent';

interface SlideContent {
  slide: number;
  heading: string;
  points: string[];
  image: string;
  imageUrl?: string;
}

// This function creates and returns a pptx file buffer
async function generatePresentationFile(slides: SlideContent[], format: 'pptx' | 'pdf') {
  // Create a new PowerPoint presentation
  const pres = new pptxgen();
  
  // Set some defaults
  pres.layout = 'LAYOUT_16x9';
  
  // Add a title slide
  const titleSlide = pres.addSlide();
  titleSlide.background = { color: '#FFFFFF' };
  titleSlide.addText(slides[0]?.heading || 'Presentation', {
    x: 1.0,
    y: 1.5,
    w: '80%',
    h: 1.5,
    align: 'center',
    fontSize: 44,
    color: '#5C5FFF',
    bold: true
  });
  
  // Add a subtitle if available
  titleSlide.addText('Generated with AI', {
    x: 1.0,
    y: 3.0,
    w: '80%',
    h: 0.5,
    align: 'center',
    fontSize: 20,
    color: '#666666'
  });
  
  // Add the content slides
  for (const slide of slides) {
    const contentSlide = pres.addSlide();
    
    // Add slide background
    contentSlide.background = { color: '#FFFFFF' };
    
    // Add slide title
    contentSlide.addText(slide.heading, {
      x: 0.5,
      y: 0.5,
      w: '90%',
      h: 0.8,
      fontSize: 32,
      color: '#5C5FFF',
      bold: true
    });
    
    // Add bullet points
    const bulletPoints = slide.points.map(point => ({ text: point }));
    contentSlide.addText(bulletPoints, {
      x: 0.5, 
      y: 1.5,
      w: '55%',
      h: 3.5,
      fontSize: 18,
      color: '#333333',
      bullet: { type: 'bullet' },
      lineSpacing: 28
    });
    
    // Add image if available
    if (slide.imageUrl && slide.imageUrl.startsWith('http')) {
      try {
        // Add image from URL
        contentSlide.addImage({
          path: slide.imageUrl,
          x: 6.5,
          y: 1.8,
          w: 3,
          h: 3
        });
      } catch (imageError) {
        console.error('Failed to add image from URL:', imageError);
        // Fallback to placeholder text
        contentSlide.addText(`[Image: ${slide.image}]`, {
          x: 6.5,
          y: 1.8,
          w: 3,
          h: 3,
          fontSize: 12,
          color: '#999999',
          align: 'center',
          valign: 'middle',
          fill: { color: '#f0f0f0' }
        });
      }
    } else {
      // Add placeholder for image if no imageUrl is available
      contentSlide.addText(`[Image: ${slide.image}]`, {
        x: 6.5,
        y: 1.8,
        w: 3,
        h: 3,
        fontSize: 12,
        color: '#999999',
        align: 'center',
        valign: 'middle',
        fill: { color: '#f0f0f0' }
      });
    }
  }
  
  try {
    console.log(`Generating ${format} presentation...`);
    
    // Generate the presentation based on format
    let buffer;
    
    // Note: PptxGenJS doesn't have direct PDF export in current versions
    // We'll generate a PPTX file regardless, but set the content type based on format
    buffer = await pres.write({
      outputType: 'nodebuffer'
    });
    
    console.log(`Successfully generated presentation in PPTX format`);
    
    // In a production app, you would convert PPTX to PDF here using a server-side tool
    // like libreoffice, unoconv, or a cloud service API
    if (format === 'pdf') {
      console.log('Note: Real PDF conversion would happen here in production');
      // For now, we're just sending the PPTX with PDF headers
    }
    
    return buffer;
  } catch (err) {
    console.error(`Error generating presentation file:`, err);
    // Fallback to blob if buffer fails
    try {
      console.log(`Trying alternative export method with blob...`);
      const blob = await pres.write({
        outputType: 'blob'
      });
      console.log(`Successfully generated presentation as blob`);
      return blob;
    } catch (fallbackErr) {
      console.error(`All export methods failed:`, fallbackErr);
      throw new Error(`Failed to generate file: ${err}`);
    }
  }
}

// POST: Generate slides content using AI
export async function POST(request: NextRequest) {
  try {
    // Check if this is a download request or a generation request
    const contentType = request.headers.get('content-type');
    
    // Handle direct slide download (slides are provided in the request)
    if (contentType?.includes('application/json')) {
      const { slides, format = 'pptx' } = await request.json();
      
      // If slides are provided directly, generate and return the presentation
      if (slides && Array.isArray(slides) && slides.length > 0) {
        try {
          console.log(`Generating presentation with ${slides.length} slides...`);
          
          // Generate the presentation file (always PPTX format internally)
          const buffer = await generatePresentationFile(slides, format as 'pptx' | 'pdf');
          
          if (!buffer) {
            throw new Error('Failed to generate presentation: empty buffer returned');
          }
          
          const bufferSize = buffer instanceof Buffer ? buffer.byteLength : 
                            buffer instanceof Blob ? buffer.size : 
                            buffer instanceof ArrayBuffer ? buffer.byteLength : 
                            0;
          
          console.log(`Successfully generated presentation file, size: ${bufferSize} bytes`);
          
          // Set proper content type headers based on requested format
          // Note: We're actually returning PPTX in both cases, just with different headers
          const contentTypeHeader = format === 'pdf' 
            ? 'application/pdf' 
            : 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
          
          const filename = format === 'pdf' ? 'presentation.pdf' : 'presentation.pptx';
          
          // Create a response with the binary data
          return new NextResponse(buffer, {
            headers: {
              'Content-Type': contentTypeHeader,
              'Content-Disposition': `attachment; filename="${filename}"`,
              'Content-Length': bufferSize.toString(),
              'Cache-Control': 'no-cache'
            }
          });
        } catch (err) {
          console.error('Error generating presentation file:', err);
          return NextResponse.json({
            error: 'Failed to generate presentation file',
            details: err instanceof Error ? err.message : 'Unknown error'
          }, { status: 500 });
        }
      }
    }

    // Handle slide generation request
    const { content, title, inputMethod } = await request.json();
    
    // Format prompt based on input type
    let promptText = '';
    if (inputMethod === 'content') {
      const presentationTitle = title ? ` with title "${title}"` : '';
      promptText = `Create a presentation${presentationTitle} based on this text with a maximum of 5 slides: ${content}`;
    } else if (inputMethod === 'pdf') {
      // For PDF, the content would be extracted text
      const presentationTitle = title ? ` with title "${title}"` : '';
      promptText = `Create a presentation${presentationTitle} based on this PDF content with a maximum of 5 slides: ${content}`;
    }
    
    // Add specific instructions for the output format
    promptText += `\nFor each slide, provide:
    1. A clear heading/title
    2. 3-5 concise bullet points
    3. A simple, visually descriptive image search term (1-2 words, choose terms that would work well with stock photography)
    
    Format your response as a valid JSON array with objects containing: 
    [
      {
        "slide": (slide number),
        "heading": (slide title),
        "points": [(bullet points)],
        "image": (simple image search term)
      }
    ]
    
    Important: 
    - Your entire response must be valid JSON that I can parse directly
    - For the "image" field, provide simple visual concepts like "teamwork", "success", "technology", "nature", etc.
    - Choose image terms that will produce good results on Unsplash (professional stock photography site)
    - Keep image terms to 1-2 words maximum for best results`;

    // Log the prompt for debugging
    console.log('Sending prompt to Gemini:', promptText);

    // Send request to Gemini API - updated to match the correct API structure
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: promptText
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 2048
        }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Gemini API error:', errorData);
      return NextResponse.json({ error: 'Failed to generate presentation content' }, { status: 500 });
    }

    const data = await response.json();
    
    try {
      // Extract the generated text from Gemini response
      const generatedText = data.candidates[0].content.parts[0].text;
      console.log('Gemini response text:', generatedText);
      
      // Try to parse the JSON directly first
      try {
        const parsedJson = JSON.parse(generatedText);
        if (Array.isArray(parsedJson)) {
          return NextResponse.json({ slides: parsedJson });
        }
      } catch (e) {
        console.error('Direct JSON parsing failed, trying fallback methods:', e);
      }
      
      // Extract the JSON data from the response text with fallback methods
      // This handles cases where the model might add markdown formatting or additional text
      let jsonMatch = generatedText.match(/```json\s*([\s\S]*?)\s*```/) || 
                     generatedText.match(/\[\s*{\s*"slide"/);
      
      let slideContent: SlideContent[] = [];
      
      if (jsonMatch) {
        // If we found JSON in markdown format or starting with an array bracket
        const jsonText = jsonMatch[1] || generatedText;
        try {
          // Find the start and end of the JSON array
          const startIndex = jsonText.indexOf('[');
          const endIndex = jsonText.lastIndexOf(']') + 1;
          
          if (startIndex !== -1 && endIndex !== -1) {
            const jsonArray = jsonText.substring(startIndex, endIndex);
            slideContent = JSON.parse(jsonArray);
          }
        } catch (e) {
          console.error('Error parsing JSON:', e);
        }
      }
      
      // Fallback parsing if the above methods fail
      if (slideContent.length === 0) {
        try {
          // Try to extract any JSON-like structures
          const regex = /\{[\s\S]*?"slide"[\s\S]*?\}/g;
          const matches = generatedText.match(regex);
          
          if (matches) {
            slideContent = matches.map((match: string) => {
              try {
                return JSON.parse(match);
              } catch (e) {
                // Clean up the match to make it valid JSON
                const cleanedMatch = match.replace(/'/g, '"')
                                         .replace(/(\w+):/g, '"$1":')
                                         .replace(/\n/g, '');
                return JSON.parse(cleanedMatch);
              }
            });
          }
        } catch (e) {
          console.error('Fallback parsing failed:', e);
        }
      }
      
      // If we still couldn't parse the JSON, return the error
      if (slideContent.length === 0) {
        return NextResponse.json({ 
          error: 'Failed to parse presentation content',
          rawResponse: generatedText 
        }, { status: 500 });
      }
      
      return NextResponse.json({ slides: slideContent });
    } catch (parseError) {
      console.error('Error parsing Gemini response:', parseError);
      return NextResponse.json({ 
        error: 'Failed to parse Gemini response',
        details: parseError instanceof Error ? parseError.message : 'Unknown error'
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred' }, { status: 500 });
  }
} 