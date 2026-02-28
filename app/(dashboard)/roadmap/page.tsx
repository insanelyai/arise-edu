"use client";

import { Suspense, useState, useEffect } from "react";
import {
  FiBook,
  FiVideo,
  FiFileText,
  FiMonitor,
  FiClock,
  FiAward,
  FiArrowRight,
  FiCheck,
  FiTarget,
  FiStar,
} from "react-icons/fi";
import { RoughNotation, RoughNotationGroup } from "react-rough-notation";
import { useSearchParams } from "next/navigation";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";

interface Resource {
  name: string;
  type: "video" | "article" | "course" | "book";
  url: string;
}

interface Stage {
  name: string;
  description: string;
  timeEstimate: string;
  skills: string[];
  resources: Resource[];
}

interface RoadmapData {
  roadmap: {
    title: string;
    overview: string;
    stages: Stage[];
    additionalTips: string[];
  };
}

const getResourceIcon = (type: string) => {
  switch (type) {
    case "video":
      return <FiVideo className='w-6 h-6' />;
    case "article":
      return <FiFileText className='w-6 h-6' />;
    case "course":
      return <FiMonitor className='w-6 h-6' />;
    case "book":
      return <FiBook className='w-6 h-6' />;
    default:
      return <FiFileText className='w-6 h-6' />;
  }
};

const getScrapedResources = async (resourceName: string, resourceType: string, topic: string) => {
  try {
    const response = await fetch('/api/roadmap-resources', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        topic,
        resourceType,
        resourceName,
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.resources || null;
  } catch (error) {
    return null;
  }
};

const NapkinStage = ({
  stage,
  index,
  isLast,
  topic,
}: {
  stage: Stage;
  index: number;
  isLast: boolean;
  topic: string;
}) => {
  const [show, setShow] = useState(false);
  const [scrapedResources, setScrapedResources] = useState<Record<string, Resource[]>>({});
  const [loadingResources, setLoadingResources] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), index * 400);
    return () => clearTimeout(timer);
  }, [index]);

  useEffect(() => {
    const fetchResources = async () => {
      const resourcesToFetch = stage.resources.filter(resource => {
        const resourceKey = `${resource.name}-${resource.type}`;
        return !scrapedResources[resourceKey] && !loadingResources[resourceKey];
      });

      if (resourcesToFetch.length === 0) return;

      const resourceKeys = resourcesToFetch.map(r => `${r.name}-${r.type}`);
      resourceKeys.forEach(key => {
        setLoadingResources(prev => ({ ...prev, [key]: true }));
      });

      try {
        const fetchPromises = resourcesToFetch.map(async (resource) => {
          const resourceKey = `${resource.name}-${resource.type}`;
          try {
            const scraped = await getScrapedResources(resource.name, resource.type, topic);
            return { key: resourceKey, resources: scraped || [] };
          } catch (error) {
            console.error(`Error fetching resources for ${resource.name}:`, error);
            return { key: resourceKey, resources: [] };
          }
        });

        const results = await Promise.all(fetchPromises);
        const resourcesMap: Record<string, Resource[]> = {};
        
        results.forEach(({ key, resources }) => {
          resourcesMap[key] = resources;
        });

        setScrapedResources(prev => ({ ...prev, ...resourcesMap }));
      } catch (error) {
        console.error('Error fetching resources:', error);
      } finally {
        resourceKeys.forEach(key => {
          setLoadingResources(prev => {
            const newState = { ...prev };
            delete newState[key];
            return newState;
          });
        });
      }
    };

    if (stage.resources.length > 0 && topic) {
      fetchResources();
    }
  }, [stage.resources, topic]);

  return (
    <motion.div
      className='relative mb-12'
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.2 }}
    >
      <div className='flex items-start gap-8'>
        {/* Stage number and connector */}
        <div className='flex flex-col items-center'>
          <RoughNotation
            type='circle'
            show={show}
            strokeWidth={3}
            padding={12}
            iterations={2}
            animationDuration={800}
            color="#6C5CE7"
          >
            <div className='w-16 h-16 flex items-center justify-center font-display text-2xl bg-[#6C5CE7] text-white rounded-full'>
              {index + 1}
            </div>
          </RoughNotation>
          {!isLast && (
            <div className='h-32 w-px bg-[#6C5CE7]/20 my-4 rough-line'></div>
          )}
        </div>

        {/* Content */}
        <div className='flex-1'>
          <RoughNotationGroup show={show}>
            <div className='bg-white rounded-2xl p-8 napkin-card shadow-xl hover:shadow-2xl transition-all duration-300'>
              <div className='flex items-center gap-3 mb-6'>
                <RoughNotation type='underline' color='#6C5CE7' padding={4}>
                  <h3 className='text-3xl font-display font-bold'>{stage.name}</h3>
                </RoughNotation>
              </div>

              <p className='text-gray-600 mb-6 text-lg font-body'>
                {stage.description}
              </p>

              <div className='flex items-center gap-3 text-lg text-[#6C5CE7] mb-8 font-body'>
                <FiClock className="w-6 h-6" />
                <span>{stage.timeEstimate}</span>
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                <div>
                  <RoughNotation
                    type='bracket'
                    brackets={["left", "right"]}
                    padding={12}
                    color="#6C5CE7"
                  >
                    <div className='p-4'>
                      <h4 className='font-display text-2xl mb-4 text-[#6C5CE7]'>
                        Skills to Learn:
                      </h4>
                      <div className='flex flex-wrap gap-3'>
                        {stage.skills.map((skill, i) => (
                          <RoughNotation
                            key={i}
                            type='highlight'
                            color='#E0DEE6'
                            show={show}
                          >
                            <span className='px-4 py-2 text-lg font-body bg-white rounded-full'>
                              {skill}
                            </span>
                          </RoughNotation>
                        ))}
                      </div>
                    </div>
                  </RoughNotation>
                </div>

                <div>
                  <h4 className='font-display text-2xl mb-4 text-[#6C5CE7]'>Resources:</h4>
                  <div className='space-y-3'>
                    {stage.resources.map((resource, i) => {
                      const resourceKey = `${resource.name}-${resource.type}`;
                      const scraped = scrapedResources[resourceKey] || [];
                      const isLoading = loadingResources[resourceKey];
                      const hasScrapedResources = scraped.length > 0;

                      if (isLoading) {
                        return (
                          <div key={i} className='p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700'>
                            <div className='flex items-center gap-3'>
                              {getResourceIcon(resource.type)}
                              <span className='flex-1 font-body text-sm text-slate-600 dark:text-slate-400'>
                                Loading resources...
                              </span>
                              <div className='animate-spin rounded-full h-4 w-4 border-2 border-[#6C5CE7] border-t-transparent'></div>
                            </div>
                          </div>
                        );
                      }

                      if (!hasScrapedResources) {
                        return null;
                      }

                      return (
                        <div key={i} className='space-y-2'>
                          {scraped.map((displayResource, idx) => (
                            <RoughNotation key={idx} type='box' padding={8} show={show} color="#6C5CE7">
                              <a
                                href={displayResource.url}
                                target='_blank'
                                rel='noopener noreferrer'
                                className='block p-3 hover:bg-[#6C5CE7]/5 transition-colors rounded-lg group'
                              >
                                <div className='flex items-start gap-3'>
                                  <div className='mt-1 flex-shrink-0'>
                                    {getResourceIcon(displayResource.type)}
                                  </div>
                                  <div className='flex-1 min-w-0'>
                                    <div className='flex items-center gap-2 mb-1'>
                                      <span className='font-body text-base font-medium text-slate-900 dark:text-slate-100 group-hover:text-[#6C5CE7] transition-colors line-clamp-2'>
                                        {displayResource.name}
                                      </span>
                                      <span className='text-xs text-slate-500 dark:text-slate-400 flex-shrink-0'>
                                        {displayResource.type}
                                      </span>
                                    </div>
                                    {displayResource.summary && (
                                      <p className='text-xs text-slate-500 dark:text-slate-400 line-clamp-2'>
                                        {displayResource.summary}
                                      </p>
                                    )}
                                  </div>
                                  <FiArrowRight className="w-4 h-4 text-[#6C5CE7] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-1" />
                                </div>
                              </a>
                            </RoughNotation>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </RoughNotationGroup>
        </div>
      </div>
    </motion.div>
  );
};

// Replace the template literal styles with a JavaScript style object
const roadmapStyles = {
  fontStyles: `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@400;600;700&display=swap');

    .font-display {
      font-family: 'Playfair Display', serif;
    }

    .font-body {
      font-family: 'Inter', sans-serif;
    }

    .napkin-card {
      background-color: #ffffff;
      box-shadow: 0 4px 20px rgba(108, 92, 231, 0.1);
      position: relative;
      border: 1px solid rgba(108, 92, 231, 0.1);
    }

    .napkin-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(45deg, transparent 98%, #6C5CE7 98%);
      pointer-events: none;
      opacity: 0.1;
    }

    .rough-line {
      position: relative;
    }

    .rough-line::before {
      content: '';
      position: absolute;
      left: -1px;
      right: -1px;
      height: 100%;
      background-image: repeating-linear-gradient(
        0deg,
        #6C5CE7,
        #6C5CE7 4px,
        transparent 4px,
        transparent 8px
      );
      opacity: 0.2;
    }
  `
};

function RoadmapInner() {
  // Update style application in useEffect
  useEffect(() => {
    const styleSheet = document.createElement("style");
    styleSheet.textContent = roadmapStyles.fontStyles;
    document.head.appendChild(styleSheet);
    return () => {
      document.head.removeChild(styleSheet);
    };
  }, []);

  const searchParams = useSearchParams();
  const topic = searchParams.get("topic") || "";
  const experience = searchParams.get("experience") || "beginner";
  const roadmapId = searchParams.get("roadmapId") || "";
  const [isLoading, setIsLoading] = useState(true);
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRoadmap = async () => {
      if (!topic && !roadmapId) {
        setError("No topic or roadmap ID provided");
        setIsLoading(false);
        return;
      }

      try {
        if (roadmapId) {
          toast.loading("Loading roadmap...", { id: "roadmap" });
          const response = await fetch(`/api/roadmaps/${roadmapId}`);
          if (response.ok) {
            const data = await response.json();
            setRoadmap({ roadmap: data.roadmap });
            toast.success("Roadmap loaded!", { id: "roadmap" });
            setIsLoading(false);
            return;
          }
        }

        toast.loading("Generating your personalized roadmap...", { id: "roadmap" });
        const response = await fetch("/api/generate-roadmap", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            topic,
            experience,
            focus: "",
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to generate roadmap");
        }

        const data = await response.json();
        setRoadmap(data);
        toast.success("Roadmap generated and saved!", { id: "roadmap" });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Something went wrong", { id: "roadmap" });
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setIsLoading(false);
      }
    };

    loadRoadmap();
  }, [topic, experience, roadmapId]);

  if (isLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gradient-to-br '>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-16 w-16 border-b-4 mx-auto mb-6'></div>
          <p className='text-gray-600 font-body text-xl'>Generating your personalized roadmap...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-[#6C5CE7]/5 to-[#A8A4E6]/5'>
        <div className='text-center max-w-md mx-auto p-8 bg-white rounded-2xl shadow-xl'>
          <div className='bg-red-50 text-red-500 p-6 rounded-xl mb-6'>
            <p className='font-body text-lg'>{error}</p>
          </div>
          <p className='text-gray-600 font-body text-lg'>Please try again later</p>
        </div>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-[#6C5CE7]/5 to-[#A8A4E6]/5'>
        <div className='text-center max-w-md mx-auto p-8 bg-white rounded-2xl shadow-xl'>
          <p className='text-gray-600 font-body text-lg'>No roadmap data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className='max-w-6xl mx-auto p-8 bg-gradient-to-br  min-h-screen'>
      <div className="absolute inset-0">
        <div className="absolute inset-0"
          style={{
            backgroundImage: `
                            linear-gradient(to right, rgba(99, 102, 241, 0.05) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(99, 102, 241, 0.05) 1px, transparent 1px)
            `,
            backgroundSize: '64px 64px'
          }}
        />
      </div>
      <div className='text-center mb-16'>
        <RoughNotationGroup show>
          <RoughNotation type='underline' color='#6C5CE7' strokeWidth={3}>
            <h1 className='text-5xl font-display font-bold mb-6 text-[#1E1E2E]'>
              Your Learning Path
            </h1>
          </RoughNotation>
          <p className='text-gray-600 font-body text-xl'>
            Master {topic} with this personalized roadmap
          </p>
        </RoughNotationGroup>
      </div>

      <div className='space-y-16'>
        <div className='text-center max-w-3xl mx-auto'>
          <RoughNotationGroup show>
            <RoughNotation type='underline' color='#6C5CE7'>
              <h2 className='text-4xl font-display font-bold mb-6 text-[#1E1E2E]'>
                {roadmap.roadmap.title}
              </h2>
            </RoughNotation>
            <p className='text-gray-600 font-body text-xl'>
              {roadmap.roadmap.overview}
            </p>
          </RoughNotationGroup>
        </div>

        <div className='relative px-4'>
          {roadmap.roadmap.stages.map((stage, index) => (
            <NapkinStage
              key={index}
              stage={stage}
              index={index}
              isLast={index === roadmap.roadmap.stages.length - 1}
              topic={topic}
            />
          ))}
        </div>

        {roadmap.roadmap.additionalTips.length > 0 && (
          <RoughNotationGroup show>
            <div className='p-10 napkin-card'>
              <RoughNotation type='underline' color='#6C5CE7'>
                <h3 className='text-3xl font-display font-bold mb-6 text-[#1E1E2E]'>Pro Tips</h3>
              </RoughNotation>
              <ul className='space-y-4'>
                {roadmap.roadmap.additionalTips.map((tip, index) => (
                  <motion.li
                    key={index}
                    className='flex items-start gap-4 p-4 bg-[#6C5CE7]/5 rounded-xl'
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <FiAward className='w-6 h-6 text-[#6C5CE7] mt-1' />
                    <span className='text-gray-700 font-body text-lg'>
                      {tip}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </RoughNotationGroup>
        )}
      </div>
    </div>
  );
}

export default function RoadmapPage() {
  return (
    <Suspense fallback={null}>
      <RoadmapInner />
    </Suspense>
  );
}
