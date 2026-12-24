"use client";

import { CSSProperties, useEffect, useRef, useState } from "react";

const stops = [
    { city: "Toronto", place: "Near U of T", longitude: -79.4 },
    { city: "New York", place: "Kips Bay", longitude: -73.978 },
    { city: "San Francisco", place: "North Beach", longitude: -122.41 },
    { city: "New York", place: "Long Island City", longitude: -73.949 },
];

// Left to right is longitude, top to bottom is time. The width must match .lived-path in globals.css.
const WIDTH = 336;
const WEST = { longitude: -122.41, x: 104 };
const EAST = { longitude: -73.949, x: 226 };
const FIRST_Y = 11;
const ROW = 94;
const LABEL_GAP = 14;

const round = (n: number) => Math.round(n * 10) / 10;

const points = stops.map((stop, i) => ({
    x: round(
        WEST.x +
            ((stop.longitude - WEST.longitude) / (EAST.longitude - WEST.longitude)) * (EAST.x - WEST.x)
    ),
    y: FIRST_Y + i * ROW,
}));

const legs = points.slice(1).map((to, i) => {
    const from = points[i];
    const middle = (from.y + to.y) / 2;
    return `M${from.x} ${from.y}C${from.x} ${middle} ${to.x} ${middle} ${to.x} ${to.y}`;
});

const height = FIRST_Y + ROW * (stops.length - 1) + 31;

const step = (i: number) => ({ "--step": i } as CSSProperties);

// Draw once per page load, not every time someone comes back to the homepage.
let hasDrawn = false;

const LivedPath = () => {
    const ref = useRef<HTMLDivElement>(null);
    const [drawn, setDrawn] = useState(hasDrawn);

    useEffect(() => {
        const element = ref.current;
        if (drawn || !element) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                hasDrawn = true;
                setDrawn(true);
            },
            { threshold: 0.4 }
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [drawn]);

    return (
        <div ref={ref} className={drawn ? "lived-path is-drawn" : "lived-path"}>
            <noscript>
                <style>{".lived-path .leg{stroke-dashoffset:0}.lived-path .stop{opacity:1}"}</style>
            </noscript>
            <svg aria-hidden="true" width={WIDTH} height={height} viewBox={`0 0 ${WIDTH} ${height}`} fill="none">
                {legs.map((d, i) => (
                    <path key={d} className="leg" d={d} pathLength={1} style={step(i)} />
                ))}
                {points.map((point, i) => (
                    <circle key={point.y} className="stop" cx={point.x} cy={point.y} r={3.5} style={step(i)} />
                ))}
            </svg>
            <ol>
                {stops.map((stop, i) => {
                    const isWest = stop.longitude === WEST.longitude;
                    const side = isWest
                        ? { right: WIDTH - WEST.x + LABEL_GAP, textAlign: "right" as const }
                        : { left: EAST.x + LABEL_GAP };
                    return (
                        <li key={stop.place} className="stop" style={{ ...step(i), top: points[i].y - 10, ...side }}>
                            <span className="city">{stop.city}</span>
                            <span className="place">{stop.place}</span>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
};

export default LivedPath;
