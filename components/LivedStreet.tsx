"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

// Every scene is drawn on a 140 by 114 grid, with the pavement at y 112.
// Whole numbers land on pixel centres because the viewBox starts at -0.5.
const GROUND = 112;
// The pavement runs on past the scene, under the gap and the start of the next one.
const FLAT = `M0 ${GROUND}H175`;

type Point = [number, number];

const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const line = (...points: Point[]) => `M${points.map((point) => point.join(" ")).join("L")}`;
const ring = (x: number, y: number, r: number) =>
    `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const repeat = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const grid = (xs: number[], ys: number[], w: number, h: number) =>
    xs.map((x) => ys.map((y) => box(x, y, w, h)).join("")).join("");
// A sash window: the opening and its meeting rail.
const sash = (x: number, y: number, w: number, h: number) => box(x, y, w, h) + `M${x} ${y + h / 2}h${w}`;
// A lit pane, inside the frame.
const pane = (x: number, y: number, w: number, h: number) => box(x + 0.5, y + 0.5, w - 1, h - 1);

// North Beach climbs a hill, then comes down as steps.
const STEPS = "v4h3".repeat(11);
const hill = (x: number) => GROUND - x / 2;
// Points along the slope and straight out from it.
const onSlope = (...points: Point[]) =>
    line(
        ...points.map(([along, out]): Point => [
            Number((63 + along * 0.894 + out * 0.447).toFixed(1)),
            Number((80.5 - along * 0.447 + out * 0.894).toFixed(1)),
        ])
    );
const HOUSES: Point[] = [
    [0, 52],
    [26, 39],
];

type Scene = {
    city: string;
    place: string;
    timeZone: string;
    latitude: number;
    longitude: number;
    pavement: string;
    // The hill's own shape, which hides what goes behind it.
    earth?: string;
    // Painted back to front: landmark, vehicle, home, details, then the rest of the street.
    landmark?: string;
    vehicle: ReactNode;
    home: string;
    details: string;
    street?: string;
    lights: string;
    // Nothing of the vehicle shows left of this.
    vehicleFrom?: number;
    // Where the vehicle is out of sight, relative to where it stands.
    away: Point;
    back: Point;
};

const scenes: Scene[] = [
    {
        city: "Toronto",
        place: "Near U of T",
        timeZone: "America/Toronto",
        latitude: 43.66,
        longitude: -79.4,
        pavement: FLAT,
        // CN Tower
        landmark:
            "M121 112L123.5 45M128 112L125.5 45M120 39L122 45H127L129 39ZM120 39L121 36H128L129 39M123.5 36L124 22H125L125.5 36M124.5 22V4",
        // Bicycle
        vehicle: (
            <path
                d={
                    ring(66, 106.5, 5.5) +
                    ring(80, 106.5, 5.5) +
                    "M66 106.5L70 98.5H77L73 106.5ZM73 106.5L69 96.5M67 96.5H71M80 106.5L76.5 96H79.5"
                }
            />
        ),
        // A bay-and-gable house
        home:
            line([15, 27], [44, 27], [54, 48], [54, GROUND], [0, GROUND], [0, 48], [15, 18], [30, 48], [54, 48]) +
            box(41, 15, 6, 12),
        details:
            line([3, 48], [15, 24], [27, 48]) +
            "M12 40V36a3 3 0 0 1 6 0V40Z" +
            "M0 48H30M3 52V104M8 52V104M22 52V104M27 52V104M3 52H27M3 74H27M3 79H27M3 104H27" +
            sash(10, 55, 10, 16) +
            sash(10, 82, 10, 18) +
            sash(37, 54, 9, 14) +
            "M30 80L33 75H54M30 80H54M32 80V106M51 80V106M30 106H54M30 109H54M41 15H47" +
            "M37 106V85H45V106M37 90H45M43 98V99",
        // Maple
        street:
            "M95 112C96 103 96 96 95 88M98 112C97.5 104 98 98 98.5 90M95 88C93 80 88 75 82 70M95 88C95 78 97 70 95 58" +
            "M98.5 90C100 81 106 76 111 69M96 76C99 70 102 65 102 56M88 75C86 70 86 65 87 60M82 70C79 69 77 67 75 64" +
            "M104 79C109 78 112 78 115 75M95.8 66C93 62 92 58 92 53M107 73C107 68 108 65 110 61",
        lights: pane(10, 55, 10, 16) + pane(37, 85, 8, 5),
        away: [122, 0],
        back: [-34, 0],
    },
    {
        city: "New York",
        place: "Kips Bay",
        timeZone: "America/New_York",
        latitude: 40.74,
        longitude: -73.98,
        pavement: FLAT,
        // Empire State Building
        landmark:
            "M94 112V60H97V46H101V34H104V26H107L108 18L109 26H112V34H115V46H119V60H122V112M108 18V2M104 60V112M108 40V112M112 60V112",
        // Taxi
        vehicle: (
            <>
                <path
                    className="filled"
                    d={
                        "M91 109V103L98 102L102 97H113L118 102L124 103V109Z" +
                        ring(97, 109, 2.5) +
                        ring(118, 109, 2.5) +
                        box(105, 94, 5, 3) +
                        "M98 102H118M108 97V109"
                    }
                />
                <path className="lights" d={box(105.5, 94.5, 4, 2)} />
            </>
        ),
        // A walk-up with a fire escape, and its neighbour
        home: box(58, 44, 26, 68) + box(2, 18, 56, 94) + box(0, 12, 60, 6),
        details:
            repeat(9, (i) => `M${6 + i * 6} 12V18`) +
            [8, 23, 42].map((x) => [24, 44, 64].map((y) => sash(x, y, 9, 13)).join("")).join("") +
            "M2 84H58M58 48H84" +
            grid([63, 73], [54, 70, 86], 6, 10) +
            "M8 104V88H17V104M8 92H17M15 97V98M5 104H20V112M5 104V112M5 108H20" +
            "M26 112V88H54V112M26 94H54M40 94V112M26 88L24 94M54 88L56 94M24 94H56",
        street:
            "M20 39H54M20 59H54M20 79H54M20 34H54M20 54H54M20 74H54M20 34V39M54 34V39M20 54V59M54 54V59M20 74V79M54 74V79" +
            "M27 39L46 59M30 39L49 59M46 59L27 79M49 59L30 79M50 79V88",
        lights: pane(42, 44, 9, 13) + pane(8, 88, 9, 4),
        away: [86, 0],
        back: [-44, 0],
    },
    {
        city: "San Francisco",
        place: "North Beach",
        timeZone: "America/Los_Angeles",
        latitude: 37.8,
        longitude: -122.41,
        pavement: `M0 ${GROUND}L88 68H107${STEPS}H175`,
        earth: `M0 ${GROUND}L88 68H107${STEPS}V${GROUND + 1}H0Z`,
        // Coit Tower
        landmark: "M93 68V25H103V68M92 25H104V21H92ZM94 21V17H102V21M96 68V28M98 68V28M100 68V28",
        // Cable car
        vehicle: (
            <>
                <path
                    className="filled"
                    d={
                        onSlope([0, -1.5], [24, -1.5], [24, -7], [0, -7]) +
                        "Z" +
                        onSlope([1, -12], [23, -12], [21, -14.5], [3, -14.5]) +
                        "Z" +
                        [2, 7, 12, 17, 22].map((along) => onSlope([along, -7], [along, -12])).join("") +
                        [5, 19].map((along) => onSlope([along, -1.5], [along, 0])).join("")
                    }
                />
                <path
                    className="lights"
                    d={[8, 13].map((along) => onSlope([along, -8], [along + 3, -8], [along + 3, -11], [along, -11]) + "Z").join("")}
                />
            </>
        ),
        // Two houses stepping up the hill
        home: HOUSES.map(([x, y]) => line([x, y], [x + 26, y], [x + 26, hill(x + 26)], [x, hill(x)]) + "Z").join(""),
        details:
            HOUSES.map(
                ([x, y]) =>
                    `M${x} ${y + 4}H${x + 26}` +
                    repeat(6, (i) => `M${x + 3 + i * 4} ${y}v4`) +
                    `M${x + 2} ${y + 8}H${x + 17}V${y + 38}H${x + 2}ZM${x + 5} ${y + 8}v30M${x + 14} ${y + 8}v30M${x + 2} ${y + 22}h15M${x + 2} ${y + 24}h15` +
                    sash(x + 7, y + 10, 5, 10) +
                    sash(x + 7, y + 26, 5, 10) +
                    sash(x + 19, y + 10, 5, 10) +
                    `M${x + 19} ${hill(x + 19)}V${y + 28}h5V${hill(x + 24)}M${x + 19} ${y + 32}h5`
            ).join("") +
            // Handrail beside the steps
            "M107 68V60L137 100V108M116 80V72M128 96V88",
        lights: pane(33, 49, 5, 10) + pane(7, 78, 5, 10),
        // Down the hill, behind the houses, and up again.
        away: [-37.5, 18.75],
        back: [-37.5, 18.75],
    },
    {
        city: "New York",
        place: "Long Island City",
        timeZone: "America/New_York",
        latitude: 40.74,
        longitude: -73.95,
        pavement: `M0 ${GROUND}H139.5`,
        // Elevated train
        vehicle: (
            <>
                <path
                    className="filled"
                    d={
                        "M70 75V63Q70 60 73 60H103V75ZM105 75V60H139V75ZM103 73H105M72 63H76V68H72" +
                        [81, 96, 109, 128].map((x) => `M${x} 75V63h5V75`).join("")
                    }
                />
                <path className="lights" d={box(89, 64, 4, 4) + grid([117, 122, 135.5], [64], 3, 4)} />
            </>
        ),
        // A loft building
        home: box(0, 44, 62, 68),
        details:
            "M0 49H62" +
            grid([5, 24, 43], [54, 73, 92], 14, 14) +
            repeat(3, (i) => repeat(3, (j) => `M${5 + 19 * i} ${61 + 19 * j}h14M${12 + 19 * i} ${54 + 19 * j}v14`)),
        // Water tower and the viaduct
        street:
            "M16 44L18 30M38 44L36 30M27 44V30M17 37H37M17 37L36 30M37 37L18 30M15 30H39M17 30V12M37 30V12M15 12L27 3L39 12ZM17 18H37M17 24H37" +
            "M62 78H139.5M62 82H139.5M80 82V112M84 82V112M118 82V112M122 82V112M80 88L74 82M84 88L90 82M118 88L112 82M122 88L128 82",
        lights: pane(43, 54, 14, 14),
        // The train is longer than the loft it comes out from behind.
        vehicleFrom: 31,
        away: [76, 0],
        back: [-80, 0],
    },
];

const RADIANS = Math.PI / 180;

// Whether the sun is below the horizon, from the usual approximation of its position.
const isDark = ({ latitude, longitude }: Scene, now: Date) => {
    const day = (now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 0)) / 86400000;
    const declination = -23.44 * Math.cos((360 / 365) * (day + 10) * RADIANS);
    const solarHour = now.getUTCHours() + now.getUTCMinutes() / 60 + longitude / 15;
    const altitude =
        Math.sin(latitude * RADIANS) * Math.sin(declination * RADIANS) +
        Math.cos(latitude * RADIANS) * Math.cos(declination * RADIANS) * Math.cos((solarHour - 12) * 15 * RADIANS);
    return altitude < Math.sin(-0.83 * RADIANS);
};

// Time for the pavement to cross one scene. Must match --leg in globals.css.
const LEG = 800;
const EASE_IN_OUT = "cubic-bezier(0.45, 0, 0.55, 1)";
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
// Between one vehicle setting off by itself and the next.
const QUIET = 7000;

const at = ([x, y]: Point) => `translate(${x}px, ${y}px)`;
const HERE = at([0, 0]);

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The street draws once per page load, not on every visit to the homepage.
let hasDrawn = false;

export default function LivedStreet() {
    const listRef = useRef<HTMLOListElement>(null);
    const vehicleRefs = useRef<(SVGGElement | null)[]>([]);
    const rides = useRef<(Animation | undefined)[]>([]);
    const [stage, setStage] = useState<"blank" | "drawing" | "drawn">(hasDrawn ? "drawn" : "blank");
    // The scene under the pointer, which shows its local time.
    const [active, setActive] = useState<number | null>(null);
    // Unknown until the page is in the browser, so that the server's markup matches.
    const [now, setNow] = useState<Date | null>(null);

    const isRiding = (i: number) => {
        const state = rides.current[i]?.playState;
        return state === "running" || state === "paused";
    };

    // Ride off out of sight, then come back to the same spot. A ride always finishes.
    const ride = (i: number) => {
        const vehicle = vehicleRefs.current[i];
        if (!vehicle || isRiding(i) || prefersReducedMotion()) return;
        const { away, back } = scenes[i];
        rides.current[i] = vehicle.animate(
            [
                { offset: 0, transform: HERE, easing: EASE_IN_OUT },
                { offset: 0.45, transform: at(away) },
                { offset: 0.45, transform: at(back) },
                { offset: 0.6, transform: at(back), easing: EASE_OUT },
                { offset: 1, transform: HERE },
            ],
            { duration: 3200 }
        );
    };

    useEffect(() => {
        setNow(new Date());
        const timer = window.setInterval(() => setNow(new Date()), 10000);
        return () => window.clearInterval(timer);
    }, []);

    useEffect(() => {
        const list = listRef.current;
        if (!list) return;
        let quietTimer: number | undefined;
        let next = 0;

        const draw = () => {
            hasDrawn = true;
            if (prefersReducedMotion()) {
                setStage("drawn");
                return;
            }
            setStage("drawing");
            // Each vehicle comes out from behind its building once that's up.
            scenes.forEach(({ back }, i) => {
                rides.current[i] = vehicleRefs.current[i]?.animate(
                    [
                        { transform: at(back), opacity: 0 },
                        { opacity: 1, offset: 0.01 },
                        { transform: HERE, opacity: 1 },
                    ],
                    { duration: 1100, delay: i * LEG + 750, easing: EASE_OUT, fill: "backwards" }
                );
            });
        };

        const observer = new IntersectionObserver(
            ([entry]) => {
                window.clearInterval(quietTimer);
                if (!entry.isIntersecting) return;
                if (!hasDrawn) draw();
                quietTimer = window.setInterval(() => {
                    ride(next);
                    next = (next + 1) % scenes.length;
                }, QUIET);
            },
            { threshold: 0.4 }
        );
        observer.observe(list);
        return () => {
            observer.disconnect();
            window.clearInterval(quietTimer);
        };
    }, []);

    return (
        <ol ref={listRef} className={`lived-street is-${stage}`}>
            {scenes.map((scene, i) => (
                <li
                    key={scene.place}
                    className={`${active === i ? "is-active" : ""} ${now && isDark(scene, now) ? "is-dark" : ""}`}
                    style={{ "--scene": i } as React.CSSProperties}
                    onPointerEnter={() => {
                        setNow(new Date());
                        setActive(i);
                        ride(i);
                    }}
                    // A tap keeps its time on show until the next one.
                    onPointerLeave={(event) => event.pointerType !== "touch" && setActive(null)}
                >
                    <svg aria-hidden="true" viewBox="-0.5 -0.5 140 114">
                        {scene.landmark && <path className="landmark" d={scene.landmark} />}
                        {scene.earth && <path className="earth" d={scene.earth} />}
                        {scene.vehicleFrom && (
                            <clipPath id={`lived-street-${i}`}>
                                <rect x={scene.vehicleFrom} width={200} height={114} />
                            </clipPath>
                        )}
                        <g clipPath={scene.vehicleFrom ? `url(#lived-street-${i})` : undefined}>
                            <g ref={(element) => void (vehicleRefs.current[i] = element)}>{scene.vehicle}</g>
                        </g>
                        <path className="home" d={scene.home} />
                        <path className="lights" d={scene.lights} />
                        <path className="details" d={scene.details} />
                        {scene.street && <path className="street" d={scene.street} />}
                        <path className="pavement" d={scene.pavement} pathLength={1} />
                    </svg>
                    <span className="city">{scene.city}</span>
                    <span className="place">
                        <span>{scene.place}</span>
                        <span className="time" aria-hidden="true">
                            {now?.toLocaleTimeString("en-US", {
                                hour: "numeric",
                                minute: "2-digit",
                                timeZone: scene.timeZone,
                            })}
                        </span>
                    </span>
                </li>
            ))}
            <noscript>
                <style>{".lived-street.is-blank{opacity:1}"}</style>
            </noscript>
        </ol>
    );
}
