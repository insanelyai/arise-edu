"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { getVapiInstance, assistantId as defaultAssistantId } from '@/lib/vapi';

interface Message {
  role: string;
  text: string;
  type?: string;
}

export const useVapi = (customAssistantId?: string) => {
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [isCallActive, setIsCallActive] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const vapiRef = useRef<any>(null);

  const initializeVapi = useCallback(() => {
    if (!vapiRef.current) {
      const vapiInstance = getVapiInstance();
      vapiRef.current = vapiInstance;

      // Set up event listeners
      vapiInstance.on('call-start', () => {
        setIsCallActive(true);
        setIsLoading(false);
      });

      vapiInstance.on('call-end', () => {
        setIsCallActive(false);
        setIsLoading(false);
      });

      vapiInstance.on('volume-level', (volume: number) => {
        setVolumeLevel(volume);
      });

      vapiInstance.on('message', (message: any) => {
        if (message.type === 'transcript' && message.transcriptType === 'final') {
          setMessages((prev) => [
            ...prev,
            { role: message.role, text: message.transcript, type: 'transcript' },
          ]);
        } else if (message.type === 'message') {
          setMessages((prev) => [
            ...prev,
            { role: message.role, text: message.text, type: 'message' },
          ]);
        }
      });

      vapiInstance.on('error', (error: Error) => {
        console.error('Vapi error:', error);
        setIsLoading(false);
      });
    }
  }, []);

  useEffect(() => {
    initializeVapi();

    // Cleanup function to end call when component unmounts
    return () => {
      if (vapiRef.current) {
        if (isCallActive) {
          vapiRef.current.stop();
        }
      }
    };
  }, [initializeVapi, isCallActive]);

  const startCall = async () => {
    try {
      setIsLoading(true);
      const assistantIdToUse = customAssistantId || defaultAssistantId;
      await vapiRef.current.start(assistantIdToUse);
    } catch (error) {
      console.error('Error starting call:', error);
      setIsLoading(false);
    }
  };

  const stopCall = async () => {
    try {
      await vapiRef.current.stop();
    } catch (error) {
      console.error('Error stopping call:', error);
    }
  };

  const toggleCall = async () => {
    if (isCallActive) {
      await stopCall();
    } else {
      await startCall();
    }
  };

  return {
    volumeLevel,
    isCallActive,
    messages,
    isLoading,
    startCall,
    stopCall,
    toggleCall,
  };
}; 