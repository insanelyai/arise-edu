import { Html } from '@react-three/drei';

interface PlaceholderModelProps {
    title: string;
}

export function PlaceholderModel({ title }: PlaceholderModelProps) {
    return (
        <Html center>
            <div className="flex flex-col items-center justify-center p-4 text-center">
                <div className="w-12 h-12 rounded-full bg-[#5C5FFF]/10 animate-pulse flex items-center justify-center mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5C5FFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                        <line x1="12" y1="22.08" x2="12" y2="12" />
                    </svg>
                </div>
                <h3 className="text-sm font-medium text-[#3E3E46]">{title}</h3>
                <p className="text-xs text-[#3E3E46]/70">Loading 3D Model...</p>
            </div>
        </Html>
    );
} 