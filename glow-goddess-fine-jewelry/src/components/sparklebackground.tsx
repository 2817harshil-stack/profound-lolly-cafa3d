import { useEffect, useState } from "react";
import { motion } from "motion/react";

interface Sparkle {
  id: number;
  top: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
}

export default function SparkleBackground() {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  useEffect(() => {
    // Generate constant sparkling spots with random configurations
    const generated: Sparkle[] = Array.from({ length: 28 }).map((_, i) => ({
      id: i,
      top: Math.random() * 100, // percentage
      left: Math.random() * 100, // percentage
      size: Math.random() * 4 + 2, // 2px to 6px
      delay: Math.random() * 5,
      duration: Math.random() * 4 + 3, // 3s to 7s
    }));
    setSparkles(generated);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {sparkles.map((spark) => (
        <motion.div
          key={spark.id}
          className="absolute rounded-full bg-amber-200/40"
          style={{
            top: `${spark.top}%`,
            left: `${spark.left}%`,
            width: `${spark.size}px`,
            height: `${spark.size}px`,
            boxShadow: "0 0 10px 2px rgba(253, 230, 138, 0.3)",
          }}
          animate={{
            opacity: [0.1, 0.8, 0.1],
            scale: [0.8, 1.2, 0.8],
            y: [0, -15, 0],
          }}
          transition={{
            duration: spark.duration,
            repeat: Infinity,
            delay: spark.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
