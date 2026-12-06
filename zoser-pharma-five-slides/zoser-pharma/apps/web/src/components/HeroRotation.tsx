"use client";
import { useEffect } from "react";
import { rotateHero } from "./rotateHero.mjs";
export function HeroRotation(){
  useEffect(()=>{
    const hero=document.querySelector<HTMLElement>(".hero");
    if(hero) return rotateHero(hero, {"liprone-feature":"/brand/liprone-feature.webp","kids-appetite-feature":"/brand/kids-appetite-feature.webp","melatonin-feature": "/brand/melatonin-feature.webp", "double-care-feature": "/brand/double-care-feature.webp"}, false);
  },[]);
  return null;
}
