import { NextRequest, NextResponse } from 'next/server';
import { QuestionPaper, Question } from '@/app/types';

// OpenRouter API key should be in environment variables
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

export async function POST(request: NextRequest) {
  try {
    const { title, subject, content, pdfText, totalMarks, duration, difficulty, marksDistribution, inputMethod } = await request.json();
    
    if ((!content && inputMethod === 'content') || (!pdfText && inputMethod === 'pdf')) {
      return NextResponse.json({ 
        error: 'Content is required based on the selected input method' 
      }, { status: 400 });
    }
    
    if (!title || !subject) {
      return NextResponse.json({ 
        error: 'Title and subject are required' 
      }, { status: 400 });
    }
    
    console.log(`Generating question paper. Title: "${title}", Subject: "${subject}", Difficulty: "${difficulty}"`);
    
    // The text to analyze based on input method
    const textToAnalyze = inputMethod === 'content' ? content : pdfText;
    
    // Check if OpenRouter API key is available
    if (!OPENROUTER_API_KEY) {
      console.warn('OpenRouter API key not found, falling back to local processing');
      // Process the input to generate question paper without API
      const questionPaper = generateLocalQuestionPaper(title, subject, textToAnalyze, totalMarks, duration, difficulty, marksDistribution);
      return NextResponse.json({ questionPaper });
    }
    
    try {
      // Build the prompt based on the input
      const prompt = `Generate a ${difficulty} difficulty level question paper for the subject "${subject}" with the title "${title}". 
      The question paper should have a total of ${totalMarks} marks and last for ${duration} minutes.
      
      The marks distribution should be:
      - Multiple Choice Questions: ${marksDistribution.mcq} marks
      - Short Answer Questions: ${marksDistribution.short} marks
      - Long Answer Questions: ${marksDistribution.long} marks
      
      Base the questions on this content:
      ${textToAnalyze.substring(0, 7000)}
      
      Create a properly formatted question paper with appropriate sections and instructions. The question paper should look like a real examination paper for students.
      
      Output a JSON object with this structure:
      {
        "title": "Question Paper Title",
        "subject": "Subject Name",
        "totalMarks": 100,
        "duration": 180,
        "instructions": ["Instruction 1", "Instruction 2", "Instruction 3"],
        "sections": [
          {
            "title": "Section A: Multiple Choice Questions",
            "description": "Answer all questions in this section.",
            "questions": [
              {
                "id": 1,
                "text": "Question text goes here?",
                "marks": 2,
                "difficulty": "medium",
                "type": "mcq",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "answer": "A"
              }
            ]
          },
          {
            "title": "Section B: Short Answer Questions",
            "description": "Answer any 5 questions from this section.",
            "questions": [
              {
                "id": 1,
                "text": "Short answer question goes here.",
                "marks": 5,
                "difficulty": "medium",
                "type": "short"
              }
            ]
          },
          {
            "title": "Section C: Long Answer Questions",
            "description": "Answer any 2 questions from this section.",
            "questions": [
              {
                "id": 1,
                "text": "Long answer question requiring detailed explanation goes here.",
                "marks": 15,
                "difficulty": "hard",
                "type": "long"
              }
            ]
          }
        ]
      }
      
      Make sure the questions are appropriate for the specified difficulty level and are related to the content provided. Include a variety of question types and topics from the content.`;
      
      // Call OpenRouter API
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
            "X-Title": "AI Question Paper Generator",
          },
          body: JSON.stringify({
            model: "mistralai/mixtral-8x7b-instruct",
            messages: [
              {
                role: "user",
                content: prompt,
              },
            ],
            temperature: 0.7,
            max_tokens: 8000,
            response_format: { type: "json_object" },
          }),
        }
      );
      
      if (!response.ok) {
        throw new Error(`OpenRouter API error: ${response.status}`);
      }
      
      const data = await response.json();
      const responseContent = data.choices[0].message.content;
      
      // Parse the content as JSON
      let questionPaperData;
      try {
        questionPaperData = JSON.parse(responseContent);
      } catch (parseError) {
        console.error('Error parsing JSON from API:', parseError);
        throw new Error('Failed to parse AI response');
      }
      
      // Validate the question paper structure
      if (!validateQuestionPaper(questionPaperData)) {
        throw new Error('Invalid question paper format from AI');
      }
      
      return NextResponse.json({ questionPaper: questionPaperData });
      
    } catch (apiError) {
      console.error('Error with OpenRouter API:', apiError);
      // Fall back to local processing if API fails
      const questionPaper = generateLocalQuestionPaper(title, subject, textToAnalyze, totalMarks, duration, difficulty, marksDistribution);
      return NextResponse.json({ questionPaper });
    }
    
  } catch (error) {
    console.error('Error generating question paper:', error);
    return NextResponse.json({ 
      error: 'Failed to generate question paper',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// Function to validate the question paper structure
function validateQuestionPaper(data: any): boolean {
  if (!data.title || !data.subject || !data.totalMarks || !data.duration || 
      !Array.isArray(data.instructions) || !Array.isArray(data.sections)) {
    return false;
  }
  
  for (const section of data.sections) {
    if (!section.title || !Array.isArray(section.questions)) {
      return false;
    }
    
    for (const question of section.questions) {
      if (!question.id || !question.text || !question.marks || 
          !question.difficulty || !question.type) {
        return false;
      }
      
      if (question.type === 'mcq' && (!Array.isArray(question.options) || !question.options.length)) {
        return false;
      }
    }
  }
  
  return true;
}

// Function to generate a question paper locally without API (fallback)
function generateLocalQuestionPaper(
  title: string, 
  subject: string, 
  content: string, 
  totalMarks: number, 
  duration: number,
  difficulty: string,
  marksDistribution: { mcq: number, short: number, long: number }
): QuestionPaper {
  // Extract some keywords from the content to make questions more relevant
  const contentWords = content
    .split(/\s+/)
    .filter(word => word.length > 4)
    .filter(word => !['about', 'these', 'their', 'there', 'which', 'would', 'could', 'should', 'have', 'this', 'that'].includes(word.toLowerCase()));
  
  const keywords = [...new Set(contentWords)].slice(0, 20);
  
  // Helper function to get random keywords
  const getRandomKeywords = (count: number) => {
    const result = [];
    for (let i = 0; i < count && keywords.length > 0; i++) {
      const idx = Math.floor(Math.random() * keywords.length);
      result.push(keywords[idx]);
      keywords.splice(idx, 1);
    }
    return result;
  };
  
  // Create MCQ questions
  const mcqCount = Math.ceil(marksDistribution.mcq / 2); // Assuming 2 marks per MCQ
  const mcqQuestions: Question[] = Array.from({ length: mcqCount }, (_, i) => {
    const questionKeywords = getRandomKeywords(2);
    return {
      id: i + 1,
      text: `Which of the following best describes ${questionKeywords[0]} in relation to ${questionKeywords[1] || subject}?`,
      marks: 2,
      difficulty: difficulty as 'easy' | 'medium' | 'hard',
      type: 'mcq',
      options: [
        `${questionKeywords[0]} is a fundamental concept in ${subject}`,
        `${questionKeywords[0]} is not related to ${questionKeywords[1] || subject}`,
        `${questionKeywords[0]} and ${questionKeywords[1] || subject} are opposing concepts`,
        `None of the above`
      ],
      answer: 'A'
    };
  });
  
  // Create short answer questions
  const shortCount = Math.ceil(marksDistribution.short / 5); // Assuming 5 marks per short question
  const shortQuestions: Question[] = Array.from({ length: shortCount }, (_, i) => {
    const questionKeywords = getRandomKeywords(2);
    return {
      id: i + 1,
      text: `Briefly explain the relationship between ${questionKeywords[0]} and ${questionKeywords[1] || subject} (about 100 words).`,
      marks: 5,
      difficulty: difficulty as 'easy' | 'medium' | 'hard',
      type: 'short'
    };
  });
  
  // Create long answer questions
  const longCount = Math.ceil(marksDistribution.long / 10); // Assuming 10 marks per long question
  const longQuestions: Question[] = Array.from({ length: longCount }, (_, i) => {
    const questionKeywords = getRandomKeywords(3);
    let questionText = '';
    
    switch (i % 4) {
      case 0:
        questionText = `Critically analyze the importance of ${questionKeywords[0]} in the context of ${subject}. Discuss how it relates to ${questionKeywords[1]} and ${questionKeywords[2] || 'other key concepts'}.`;
        break;
      case 1:
        questionText = `Compare and contrast ${questionKeywords[0]} and ${questionKeywords[1]} in detail. What are their applications in ${subject}?`;
        break;
      case 2:
        questionText = `Explain the evolution of ${questionKeywords[0]} in ${subject}. How has it changed over time and what factors influenced these changes?`;
        break;
      case 3:
        questionText = `Discuss the practical applications of ${questionKeywords[0]} in solving real-world problems related to ${questionKeywords[1] || subject}.`;
        break;
    }
    
    return {
      id: i + 1,
      text: questionText,
      marks: 10,
      difficulty: difficulty as 'easy' | 'medium' | 'hard',
      type: 'long'
    };
  });
  
  // Create instructions based on difficulty
  const instructions = [
    "Answer all questions in the space provided.",
    `Total marks: ${totalMarks}. Time allowed: ${Math.floor(duration / 60)} hours ${duration % 60 > 0 ? `and ${duration % 60} minutes` : ''}.`,
    "Write clearly and show all your working where applicable."
  ];
  
  switch (difficulty) {
    case 'easy':
      instructions.push("This is a basic level assessment. Focus on fundamental concepts.");
      break;
    case 'medium':
      instructions.push("This is an intermediate level assessment. Demonstrate application of concepts.");
      break;
    case 'hard':
      instructions.push("This is an advanced level assessment. Critical analysis and synthesis of ideas is expected.");
      break;
  }
  
  return {
    title,
    subject,
    totalMarks,
    duration,
    instructions,
    sections: [
      {
        title: "Section A: Multiple Choice Questions",
        description: `Answer all questions in this section. Each question carries 2 marks. (Total: ${marksDistribution.mcq} marks)`,
        questions: mcqQuestions
      },
      {
        title: "Section B: Short Answer Questions",
        description: `Answer any ${Math.floor(marksDistribution.short / 5)} questions from this section. Each question carries 5 marks. (Total: ${marksDistribution.short} marks)`,
        questions: shortQuestions
      },
      {
        title: "Section C: Long Answer Questions",
        description: `Answer any ${Math.ceil(marksDistribution.long / 10)} questions from this section. Each question carries 10 marks. (Total: ${marksDistribution.long} marks)`,
        questions: longQuestions
      }
    ]
  };
} 