import React, { useRef, useEffect, useState } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  threshold?: number;
  /** Stagger delay in milliseconds (reliable inline transition-delay). */
  delay?: number;
  /** Direction the element eases in from. */
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
}

const hiddenTransform = {
  up: 'translateY(48px)',
  down: 'translateY(-48px)',
  left: 'translateX(48px)',
  right: 'translateX(-48px)',
  none: 'translateY(0)',
};

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  threshold = 0.12,
  delay = 0,
  direction = 'up',
}) => {
  const domRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            if (domRef.current) observer.unobserve(domRef.current);
          }
        });
      },
      { threshold }
    );

    const currentRef = domRef.current;
    if (currentRef) observer.observe(currentRef);

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [threshold]);

  return (
    <div
      ref={domRef}
      className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translate(0,0)' : hiddenTransform[direction],
      }}
    >
      {children}
    </div>
  );
};
