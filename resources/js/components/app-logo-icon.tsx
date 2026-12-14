import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 40 40"
            fill="none"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M7 12h9m0 0 7 8m-7-8 7-8M23 20h10"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="7" cy="12" r="3.2" fill="currentColor" />
            <circle cx="23" cy="4" r="3.2" fill="currentColor" />
            <circle cx="23" cy="20" r="3.2" fill="currentColor" />
            <circle cx="33" cy="20" r="3.2" fill="currentColor" />
        </svg>
    );
}
