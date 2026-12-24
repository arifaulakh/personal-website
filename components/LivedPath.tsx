"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

// One unbroken line, right to left and back again, that sketches a landmark on its way to each stop.
// SIZE must match .lived-path in globals.css.
const SIZE = { width: 336, height: 392 };

const TORONTO =
    "M226 72H187C181 64 180 50 179.5 34C184 33 186 31 186 28C186 25 183 23 178.5 23L178 14L176 1L174 14L173.5 23C169 23 166 25 166 28C166 31 168 33 172.5 34C172 50 171 64 165 72H148C92 72 92 160 136 160";
const KIPS_BAY =
    "H143V149H149V137H154V110H158V104H161L163 98H164L165 86L166 98H167L169 104H172V110H176V137H181V149H187V160H196C216 160 226 182 226 204";
const NORTH_BEACH =
    "C226 232 214 248 200 248H198L184 188L170 248C162 246 158 236 150 234V212H152V206C152 200 138 200 138 206V212H140V234C130 236 126 248 116 256C108 264 104 276 104 292";
const LONG_ISLAND_CITY =
    "C104 316 112 336 126 336H142V304L145 294L148 304V310C158 324 172 324 182 310V304L185 294L188 304V336H226";

const LINE = TORONTO + KIPS_BAY + NORTH_BEACH + LONG_ISLAND_CITY;

const stops = [
    {
        city: "Toronto",
        place: "Near U of T",
        timeZone: "America/Toronto",
        latitude: 43.66,
        longitude: -79.4,
        x: 226,
        y: 72,
        landmark: { x: 158, y: 0, width: 36, height: 72 },
    },
    {
        city: "New York",
        place: "Kips Bay",
        timeZone: "America/New_York",
        latitude: 40.74,
        longitude: -73.98,
        x: 226,
        y: 204,
        landmark: { x: 140, y: 85, width: 50, height: 75 },
    },
    {
        city: "San Francisco",
        place: "North Beach",
        timeZone: "America/Los_Angeles",
        latitude: 37.8,
        longitude: -122.41,
        x: 104,
        y: 292,
        landmark: { x: 118, y: 186, width: 82, height: 63 },
    },
    {
        city: "New York",
        place: "Long Island City",
        timeZone: "America/New_York",
        latitude: 40.74,
        longitude: -73.95,
        x: 226,
        y: 336,
        landmark: { x: 122, y: 290, width: 86, height: 47 },
    },
];

// The parts of the bridge the line can't reach in one stroke.
const BRIDGE = "M126 336Q138 326 142 308M142 336H188M188 308Q192 326 204 336M156 318V336M165 320.5V336M174 318V336";

const EMPIRE_STATE_WINDOWS = [
    [158, 116], [168, 116], [163, 122], [158, 128], [168, 134], [163, 134],
    [158, 142], [173, 142], [152, 143], [168, 148], [147, 153],
    [158, 153], [177, 153], [182, 153],
];

// What wakes up in each city while the dot is there. Lamps only show after dark.
const scenes: ReactNode[] = [
    <>
        <circle className="beacon" cx={176} cy={2} r={2} />
        <path className="lamps" d="M169.5 28H170.500M173.5 28H174.500M177.5 28H178.500M181.5 28H182.5" />
    </>,
    <>
        {EMPIRE_STATE_WINDOWS.map(([x, y], i) => (
            <rect key={i} className="window" x={x} y={y} width={2} height={3} style={{ animationDelay: `${(i * 7) % 5}s` }} />
        ))}
    </>,
    <>
        <path className="lamps" d="M143.5 206H144.500M146.5 206H147.500M184 206V207M181 220H182M186 226H187M180 236H181M188 240H189" />
        <path className="fog" d="M112 226q6 -4 12 0t12 0t12 0t12 0" />
        <path className="fog" d="M160 234q6 -4 12 0t12 0t12 0" />
        <path className="fog" d="M126 242q6 -4 12 0t12 0t12 0t12 0" />
    </>,
    <>
        <path className="lamps" d="M145 292V293M185 292V293M151 315H152M158 320H159M164.5 321.500H165.500M171 320H172M178 315H179" />
        <rect className="car" x={126} y={332.5} width={5} height={2.5} rx={1} />
        <rect className="car" x={126} y={332.5} width={5} height={2.5} rx={1} />
        <rect className="car back" x={201} y={337} width={5} height={2.5} rx={1} />
    </>,
];

// The theme toggle's icons.
const SUN =
    "M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z";
const MOON =
    "M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z";

const RADIANS = Math.PI / 180;

// Whether the sun is below the horizon, from the usual approximation of its position.
const isDark = ({ latitude, longitude }: { latitude: number; longitude: number }, now: Date) => {
    const day = (now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 0)) / 86400000;
    const declination = -23.44 * Math.cos(((360 / 365) * (day + 10)) * RADIANS);
    const solarHour = now.getUTCHours() + now.getUTCMinutes() / 60 + longitude / 15;
    const altitude =
        Math.sin(latitude * RADIANS) * Math.sin(declination * RADIANS) +
        Math.cos(latitude * RADIANS) * Math.cos(declination * RADIANS) * Math.cos((solarHour - 12) * 15 * RADIANS);
    return altitude < Math.sin(-0.83 * RADIANS);
};

const LABEL_GAP = 14;
const HOME = stops.length - 1;

// Time from each stop to the next.
const LEGS = [1900, 1400, 1200];
const EASE_IN_OUT = "cubic-bezier(0.45, 0, 0.55, 1)";
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

// How far along the line each stop is, from 0 to 1.
const measureStops = () => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const lengths = [TORONTO + KIPS_BAY, TORONTO + KIPS_BAY + NORTH_BEACH, LINE].map((d) => {
        path.setAttribute("d", d);
        return path.getTotalLength();
    });
    const total = lengths[lengths.length - 1];
    return [0, ...lengths.map((length) => length / total)];
};

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Draw once per page load, not every time someone comes back to the homepage.
let hasDrawn = false;

const LivedPath = () => {
    const ref = useRef<HTMLDivElement>(null);
    const lineRef = useRef<SVGPathElement>(null);
    const dotRef = useRef<HTMLSpanElement>(null);
    const runRef = useRef<Animation | null>(null);
    const homeTimer = useRef<number>();
    const drawTimers = useRef<number[]>([]);
    const [drawn, setDrawn] = useState(hasDrawn);
    // The city the dot is in, which is the one that's awake.
    const [active, setActive] = useState<number | null>(hasDrawn ? HOME : null);
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const element = ref.current;
        if (drawn || !element) return;

        const draw = () => {
            const line = lineRef.current;
            const dot = dotRef.current;
            if (!line || !dot || prefersReducedMotion()) {
                setActive(HOME);
                return;
            }

            const at = measureStops();
            const duration = LEGS.reduce((sum, leg) => sum + leg, 0);
            const arrivals = [0, ...LEGS.map((_, i) => LEGS.slice(0, i + 1).reduce((sum, leg) => sum + leg, 0))];
            const frames = arrivals.map((time, i) => ({ offset: time / duration, easing: EASE_IN_OUT, at: at[i] }));
            const delay = 200;

            line.animate(
                frames.map(({ at, ...frame }) => ({ ...frame, strokeDashoffset: 1 - at })),
                { duration, delay, fill: "backwards" }
            );
            runRef.current = dot.animate(
                frames.map(({ at, ...frame }) => ({ ...frame, offsetDistance: `${at * 100}%` })),
                { duration, delay, fill: "backwards" }
            );
            // Each city wakes as the dot gets there. Toronto's landmark comes after its stop, so it waits for a visit.
            drawTimers.current = arrivals
                .slice(1)
                .map((arrival, i) => window.setTimeout(() => setActive(i + 1), delay + arrival));
            element.querySelectorAll<Element>("[data-stop]").forEach((node) => {
                const arrival = arrivals[Number((node as HTMLElement | SVGElement).dataset.stop)];
                node.animate([{ opacity: 0 }, { opacity: 1 }], {
                    duration: 400,
                    delay: Math.max(0, delay + arrival - 200),
                    easing: EASE_OUT,
                    fill: "backwards",
                });
            });
        };

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                observer.disconnect();
                hasDrawn = true;
                draw();
                setDrawn(true);
            },
            { threshold: 0.4 }
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [drawn]);

    useEffect(
        () => () => {
            window.clearTimeout(homeTimer.current);
            drawTimers.current.forEach((timer) => window.clearTimeout(timer));
        },
        []
    );

    useEffect(() => {
        setNow(new Date());
        const timer = window.setInterval(() => setNow(new Date()), 10000);
        return () => window.clearInterval(timer);
    }, [active]);

    // Send the dot along the line to a stop, from wherever it is now.
    const runTo = (stop: number) => {
        const dot = dotRef.current;
        if (!dot || !drawn) return;
        const from = parseFloat(getComputedStyle(dot).offsetDistance);
        const to = measureStops()[stop] * 100;
        runRef.current?.cancel();
        dot.style.offsetDistance = `${to}%`;
        if (prefersReducedMotion() || Math.abs(to - from) < 0.1) return;
        runRef.current = dot.animate([{ offsetDistance: `${from}%` }, { offsetDistance: `${to}%` }], {
            duration: Math.min(1600, 400 + Math.abs(to - from) * 14),
            easing: EASE_IN_OUT,
        });
    };

    const visit = (stop: number) => {
        // The first drawing always finishes.
        if (!drawn || lineRef.current?.getAnimations().length) return;
        window.clearTimeout(homeTimer.current);
        setActive(stop);
        runTo(stop);
    };

    const goHome = () => {
        if (active === null || lineRef.current?.getAnimations().length) return;
        window.clearTimeout(homeTimer.current);
        homeTimer.current = window.setTimeout(() => {
            setActive(HOME);
            runTo(HOME);
        }, 250);
    };

    const handlers = (stop: number) => ({
        onPointerEnter: () => visit(stop),
        // A tap leaves the dot where it was sent.
        onPointerLeave: (event: { pointerType: string }) => event.pointerType !== "touch" && goHome(),
    });

    return (
        <div ref={ref} className={drawn ? "lived-path is-drawn" : "lived-path"}>
            <noscript>
                <style>{".lived-path .line{stroke-dashoffset:0}.lived-path [data-stop],.lived-path .dot{opacity:1}"}</style>
            </noscript>
            <svg aria-hidden="true" {...SIZE} viewBox={`0 0 ${SIZE.width} ${SIZE.height}`} fill="none">
                <path className="bridge" d={BRIDGE} data-stop={HOME} />
                <path ref={lineRef} className="line" d={LINE} pathLength={1} />
                {stops.map(({ place, landmark }, i) => (
                    <clipPath key={place} id={`lived-landmark-${i}`}>
                        <rect {...landmark} />
                    </clipPath>
                ))}
                {stops.map(({ place }, i) => (
                    <path
                        key={place}
                        className={active === i ? "landmark is-active" : "landmark"}
                        d={i === HOME ? LINE + BRIDGE : LINE}
                        clipPath={`url(#lived-landmark-${i})`}
                    />
                ))}
                {stops.map((stop, i) => (
                    <g
                        key={stop.place}
                        className={`scene${active === i ? " is-active" : ""}${active === i && isDark(stop, now) ? " is-dark" : ""}`}
                    >
                        {scenes[i]}
                    </g>
                ))}
                {stops.map(({ place, x, y }, i) => (
                    <circle key={place} className="ring" cx={x} cy={y} r={3.5} data-stop={i} />
                ))}
                {stops.map(({ place, landmark }, i) => (
                    <rect key={place} {...landmark} fill="transparent" {...handlers(i)} />
                ))}
            </svg>
            <ol>
                {stops.map((stop, i) => {
                    const { city, place, timeZone, x, y } = stop;
                    const side =
                        x < SIZE.width / 2
                            ? { right: SIZE.width - x + LABEL_GAP, textAlign: "right" as const }
                            : { left: x + LABEL_GAP };
                    return (
                        <li key={place} data-stop={i} style={{ top: y - 10, ...side }} {...handlers(i)}>
                            <span className="city">{city}</span>
                            <span className="place">{place}</span>
                            {active === i && (
                                <span className="time" aria-hidden="true">
                                    <svg width={11} height={11} viewBox="0 0 24 24" strokeWidth={2}>
                                        <path d={isDark(stop, now) ? MOON : SUN} />
                                    </svg>
                                    {now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone })}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>
            <span ref={dotRef} className="dot" aria-hidden="true" style={{ offsetPath: `path("${LINE}")` }} />
        </div>
    );
};

export default LivedPath;
