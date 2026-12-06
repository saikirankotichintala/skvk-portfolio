"use client";
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll } from 'framer-motion';
import { installScrollReveals } from '@/lib/scrollMotion';

function RouteMotion({children,pathname}:{children:ReactNode;pathname:string}) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const {scrollYProgress} = useScroll();
  useEffect(() => {
    if (!root.current) return;
    return installScrollReveals(root.current, Boolean(reduced));
  }, [reduced]);
  return <div ref={root} className="page-transition" data-page-path={pathname}>
    <motion.div className="reading-progress" style={{scaleX:scrollYProgress}} aria-hidden="true"/>
    <div className="page-arrival-accent" aria-hidden="true"/>
    {children}
  </div>;
}

/** Replays arrivals and scroll reveals without remounting the shared guide. */
export default function PageTransition({children}:{children:ReactNode}) {
  const pathname = usePathname();
  return <RouteMotion key={pathname} pathname={pathname}>{children}</RouteMotion>;
}
