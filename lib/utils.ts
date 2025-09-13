import Env from "@/config/Env";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateRandomNumber(): number {
  const min = 2000;
  const max = 20000;
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function bytesToMB(bytes: number): number {
  const MB = 1048576;
  return bytes / MB;
}

export function getImageUrl(image: string): string {
  // Validate image parameter
  if (!image || typeof image !== 'string' || image.trim() === '') {
    throw new Error('Invalid image parameter');
  }
  
  // Check if environment variables are set
  if (!Env.SUPABASE_URL || !Env.KanpurRealty_BUCKET) {
    console.error('Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_KanpurRealty_BUCKET');
    // For now, return the image as-is if it's already a URL
    if (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('/')) {
      return image;
    }
    // Otherwise, throw an error
    throw new Error('Supabase environment variables not configured');
  }
  
  return `${Env.SUPABASE_URL}/storage/v1/object/public/${Env.KanpurRealty_BUCKET}/${image}`;
}

export function capitializeFirst(data: string): string {
  return `${data.charAt(0).toUpperCase()}${data.slice(1)}`;
}