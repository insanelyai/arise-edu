"use client"
import appScreen from "../assets/images/product.jpg";
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef } from "react";
export const ProductShowcase = () => {
  const appImage = useRef<HTMLImageElement>(null);
  const { scrollYProgress } = useScroll({
    target: appImage,
    offset: ["start end", "end end"]

  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [15, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [.3, 1]);

  return (
    <div className="bg-black text-white bg-gradient-to-b from-black to-[#5D2CA8] py-[72px] sm:py-24">
      <div className="container mx-auto max-w-7xl">
        <h2 className="text-center text-5xl">Multiple Technologies</h2>
        <div className='max-w-4xl mx-auto'>
          <p className="text-xl text-white/70 text-center mt-5">Fly through your tasks with rapid-fire AI tools for everything. Literally everything.</p>
        </div>
        <div className="flex justify-center">
          <motion.div
            style={{
              opacity: opacity,
              rotateX: rotateX,
              transformPerspective: "800px",

            }}
            className="mt-14 p-6 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl"
          >
            <Image src={appScreen} ref={appImage} alt="app screen" className="rounded-2xl" />
          </motion.div>
        </div>

      </div>

    </div>
  )
};
