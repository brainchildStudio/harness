import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** 클래스 이름을 조건부로 모으고, 같은 속성끼리 겹치면 뒤에 온 것만 남긴다. */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
