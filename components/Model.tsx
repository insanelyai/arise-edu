import { useGLTF } from '@react-three/drei';
import { useEffect, useState } from 'react';
import * as THREE from 'three';

interface ModelProps {
    modelPath: string;
    scale?: number;
    position?: [number, number, number];
    rotation?: [number, number, number];
    title: string;
}

export function Model({ modelPath, scale = 1, position = [0, 0, 0], rotation = [0, 0, 0], title }: ModelProps) {
    const [error, setError] = useState<string | null>(null);
    const { scene, nodes } = useGLTF(modelPath);

    useEffect(() => {
        scene.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                if (child.material) {
                    child.material.side = THREE.DoubleSide;
                }
            }
        });
    }, [scene]);

    if (error) {
        return null;
    }

    return (
        <primitive
            object={scene}
            scale={scale}
            position={position}
            rotation={rotation}
            dispose={null}
        />
    );
} 