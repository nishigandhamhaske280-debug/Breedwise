import type { SVGProps } from 'react';

export function BreedWiseLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M14.5 7.5a2.5 2.5 0 0 0-5 0" />
      <path d="M5.5 13.5c0 4.5 2.5 6 6.5 6s6.5-1.5 6.5-6" />
      <path d="M12 13.5v-2" />
      <path d="M12 21.5a2 2 0 0 0 2-2c0-1.5-2-1.5-2-3s2-1.5 2-3a2 2 0 0 0-2-2" />
      <path d="M12 21.5a2 2 0 0 1-2-2c0-1.5 2-1.5 2-3s-2-1.5-2-3a2 2 0 0 1 2-2" />
      <path d="M4 13.5c-2.5-2-2.5-6 0-8" />
      <path d="M20 13.5c2.5-2 2.5-6 0-8" />
    </svg>
  );
}
