"use client"
import { cn } from "@/lib/utils";
import { useState } from "react";
import React from "react";

const FaqSection = () => {
    const [openIndex, setOpenIndex] = React.useState(null);

    const faqs = [
        {
            question: "How does ARISE's AI presentation generator work?",
            answer: "ARISE uses advanced AI algorithms to analyze your text content or PDF documents and automatically creates professional presentations with smart slide layouts, relevant images, and engaging content structure.",
        },
        {
            question: "Can I generate question papers for different subjects?",
            answer: "Yes, ARISE supports question paper generation for various subjects and educational levels. You can customize difficulty levels, question types, and format according to your curriculum requirements.",
        },
        {
            question: "Is ARISE suitable for both teachers and students?",
            answer: "Absolutely! ARISE is designed for the entire educational ecosystem. Teachers can create presentations and assessments, while students can access learning roadmaps, quizzes, and educational podcasts.",
        },
        {
            question: "What AI technologies does ARISE use?",
            answer: "ARISE integrates with leading AI models including OpenRouter, Gemini, and ElevenLabs for text-to-speech. We use cutting-edge technologies to ensure high-quality educational content generation.",
        },
        {
            question: "How secure is my educational data on ARISE?",
            answer: "We prioritize data security with enterprise-grade encryption, secure authentication, and compliance with educational privacy standards. Your content and student data are protected with industry-leading security measures.",
        },
    ];
    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap');
            
                * {
                    font-family: 'Poppins', sans-serif;
                }
            `}</style>
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-start justify-center gap-8 px-4 md:px-0">
                <img
                    className="max-w-sm w-full rounded-xl h-auto"
                    src="https://images.unsplash.com/photo-1555212697-194d092e3b8f?q=80&w=830&h=844&auto=format&fit=crop"
                    alt=""
                />
                <div>
                    <p className="text-indigo-600 text-sm font-medium">FAQ's</p>
                    <h1 className="text-3xl font-semibold">Questions about ARISE?</h1>
                    <p className="text-sm text-slate-500 mt-2 pb-4">
                        Get answers to common questions about our AI-powered educational platform and discover how ARISE can transform your teaching and learning experience.
                    </p>
                    {faqs.map((faq, index) => (
                        <div className="border-b border-slate-200 py-4 cursor-pointer" key={index} onClick={() => setOpenIndex(openIndex === index ? null : index)}>
                            <div className="flex items-center justify-between">
                                <h3 className="text-base font-medium">
                                    {faq.question}
                                </h3>
                                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className={`${openIndex === index ? "rotate-180" : ""} transition-all duration-500 ease-in-out`}>
                                    <path d="m4.5 7.2 3.793 3.793a1 1 0 0 0 1.414 0L13.5 7.2" stroke="#1D293D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                            <p className={`text-sm text-slate-500 transition-all duration-500 ease-in-out max-w-md ${openIndex === index ? "opacity-100 max-h-[300px] translate-y-0 pt-4" : "opacity-0 max-h-0 -translate-y-2"}`} >
                                {faq.answer}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default FaqSection;