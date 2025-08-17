import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const ConfettiPiece = ({ x, y, angle, speed, color }) => {
  const variants = {
    initial: {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      opacity: 1,
      rotate: Math.random() * 360,
    },
    animate: {
      x: x,
      y: y,
      opacity: 0,
      rotate: angle * 10,
      transition: {
        duration: speed,
        ease: "easeOut",
      },
    },
  };

  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      style={{
        position: 'fixed',
        width: 10,
        height: 10,
        backgroundColor: color,
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 100
      }}
    />
  );
};

export const Confetti = ({ count = 100 }) => {
  const colors = ['#fde68a', '#fcd34d', '#fbbf24', '#f59e0b'];
  const pieces = Array.from({ length: count }).map((_, i) => {
    const angle = Math.random() * 2 * Math.PI;
    const radius = Math.random() * (window.innerWidth / 2);
    return {
      id: i,
      x: window.innerWidth / 2 + Math.cos(angle) * radius,
      y: window.innerHeight / 2 + Math.sin(angle) * radius,
      angle: Math.random() * 360,
      speed: 1 + Math.random(),
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  });

  return (
    <>
      {pieces.map(piece => (
        <ConfettiPiece key={piece.id} {...piece} />
      ))}
    </>
  );
};