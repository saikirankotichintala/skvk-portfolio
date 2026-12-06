"use client";
import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { watchContextLoss } from '@/lib/webgl';
export default function WebGLContextGuard({onFailure}:{onFailure:()=>void}) {
  const {gl}=useThree();
  useEffect(()=>watchContextLoss(gl.domElement,onFailure),[gl,onFailure]);
  return null;
}
