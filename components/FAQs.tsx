"use client"
import { useState } from "react";
import PlusIcon from "../assets/icons/plus.svg";
import MinusIcon from "../assets/icons/minus.svg";
import clsx from "clsx";
import { motion, AnimatePresence } from 'framer-motion';
const items = [
  {
    question: "What is Arise?",
    answer:
      "Arise is a comprehensive AI-powered educational platform that leverages cutting-edge AI technologies including OpenRouter, Gemini, and ElevenLabs to provide tools for teachers, students, and educational institutions.",
  },
  {
    question: "What AI tools are available for teachers?",
    answer:
      "Teachers can use AI Presentation Generator, Question Paper Generator, AI Paper Generator, PDF Processing with content extraction, and Audio Narration using ElevenLabs integration for presentations.",
  },
  {
    question: "What features help students learn?",
    answer:
      "Students get Interactive Learning with AI-generated content, Quiz Generation, personalized Roadmap Generation, and AI-generated educational Podcasts to enhance their learning experience.",
  },
  {
    question: "What technologies power Arise?",
    answer:
      "Arise is built with Next.js 15, TypeScript, Tailwind CSS, and integrates multiple AI models including OpenRouter, Gemini, DeepSeek, and ElevenLabs for comprehensive educational solutions.",
  },
  {
    question: "Can I process PDF documents?",
    answer:
      "Yes. Arise includes robust PDF processing capabilities for extracting text, generating presentations from PDF content, and creating question papers based on PDF materials.",
  },
];


const AccordinationItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (

    <div className=" py-7 border-b border-white/30" onClick={() => setIsOpen(!isOpen)}>
      <div className="flex items-center ">
        <span className="flex-1 text-lg font-bold">{question}</span>
        {isOpen ? <MinusIcon /> : <PlusIcon />}

      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: '16px' }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
          >{answer}</motion.div>

        )}
      </AnimatePresence>

    </div>


  )
}

export const FAQs = () => {
  return (
    <div className="bg-black text-white py-[72px] sm:py-24 bg-gradient-to-b from-[#5D2CA8] to-black ">
      <div className="container mx-auto max-w-7xl">
        <h2 className="text-5xl sm:text-6xl sm:w-[648px] mx-auto text-center text-white">
          Frequently Asked Questions
        </h2>
        <div className="mt-12 max-w-[648px] mx-auto">
          {items.map(({ question, answer }) => (
            <AccordinationItem question={question} answer={answer} key={question} />
          ))}
        </div>
      </div>
    </div>
  )
};
