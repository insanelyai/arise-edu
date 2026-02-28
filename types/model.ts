export interface ModelType {
    id: number;
    title: string;
    description: string;
    thumbnail: string;
    modelPath: string;
    scale?: number;
    position?: [number, number, number];
    rotation?: [number, number, number];
    facts?: Array<{ question: string; answer: string }>;
    isSketchfab?: boolean;
} 