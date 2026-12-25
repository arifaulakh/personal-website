"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

// Scenes are drawn side by side on one scale, with the pavement at y 112.
// Whole numbers land on pixel centres because the viewBox starts at -0.5.
const GROUND = 112;

type Point = [number, number];

const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const line = (...points: Point[]) => `M${points.map((point) => point.join(" ")).join("L")}`;
const ring = (x: number, y: number, r: number) =>
    `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const repeat = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const grid = (xs: number[], ys: number[], w: number, h: number) =>
    xs.map((x) => ys.map((y) => box(x, y, w, h)).join("")).join("");
// A sash window: the opening and its meeting rail, on a whole pixel.
const sash = (x: number, y: number, w: number, h: number) => box(x, y, w, h) + `M${x} ${y + Math.floor(h / 2)}h${w}`;
const sashes = (xs: number[], ys: number[], w: number, h: number) =>
    xs.map((x) => ys.map((y) => sash(x, y, w, h)).join("")).join("");
// A painted area, inside its frame.
const inside = (x: number, y: number, w: number, h: number) => box(x + 0.5, y + 0.5, w - 1, h - 1);

// North Beach climbs a hill, then comes down as steps.
const HILL = `M0 ${GROUND}L56 84H72${"v4h3".repeat(7)}`;
// Points along the slope and straight out from it.
const onSlope = (...points: Point[]) =>
    line(
        ...points.map(([along, out]): Point => [
            Number((37 + along * 0.894 + out * 0.447).toFixed(1)),
            Number((93.5 - along * 0.447 + out * 0.894).toFixed(1)),
        ])
    );

// A palm: a leaning trunk and its fronds.
const palm = (x: number, y: number, foot: number) =>
    `M${foot} 112Q${x - 2} ${(y + 112) / 2} ${x - 1} ${y}M${foot + 3} 112Q${x + 1} ${(y + 112) / 2} ${x + 1} ${y}` +
    ["q-5 -7 -11 2", "q-3 -11 -12 -8", "q0 -9 -4 -13", "q1 -10 6 -12", "q4 -9 12 -6", "q6 -6 10 4"]
        .map((frond) => `M${x} ${y}${frond}`)
        .join("");

type Scene = {
    city: string;
    latitude: number;
    longitude: number;
    // From this scene to the next: in one row of seven, 632 across, and on a phone in rows of four and three, 342 across.
    // The last scene of each phone row is one short, so that rounding never wraps it.
    wide: number;
    narrow: number;
    // Set where the ground isn't flat. The earth is the hill's own shape, which hides what goes behind it.
    hill?: string;
    earth?: string;
    // Painted back to front: landmark, vehicle, home, details, then the rest of the street.
    landmark: string;
    vehicle: ReactNode;
    home: string;
    details: string;
    street?: string;
    // Amber marks the home: its front door by day, one window after dark.
    door: string;
    window: string;
    // Where the vehicle is out of sight, relative to where it stands.
    // Going away, x counts from the start of the next scene unless the vehicle stays in its own.
    away: Point;
    awayStays?: boolean;
    back: Point;
};

const scenes: Scene[] = [
    {
        city: "Philadelphia",
        latitude: 39.95,
        longitude: -75.16,
        wide: 89,
        narrow: 90,
        // Independence Hall
        landmark:
            box(55, 66, 20, 46) +
            box(57, 50, 16, 16) +
            ring(65, 58, 4.5) +
            "M59 50V36H71V50M62 50V43a3 3 0 0 1 6 0V50M60 36L62 28H68L70 36M62 28L65 14L68 28M65 14V6",
        // Trolley
        vehicle: (
            <>
                <path
                    className="filled"
                    d={
                        "M53 109V95Q53 93 55 93H78Q80 93 80 95V109Z" +
                        "M57 93L59 90H74L76 93M66 90L75 82M53 103H80" +
                        grid([56, 62, 68, 74], [96], 4, 4)
                    }
                />
                <path className="filled" d={ring(60, 109, 2.5) + ring(73, 109, 2.5)} />
            </>
        ),
        // Two rowhouses
        home: box(0, 34, 28, 78) + box(0, 30, 28, 4) + box(28, 44, 22, 68) + box(28, 40, 22, 4),
        details:
            sashes([4, 17], [40, 59], 7, 12) +
            sash(4, 82, 7, 14) +
            sashes([31, 41], [50, 67], 6, 11) +
            sash(31, 86, 5, 12) +
            "M0 77H28M28 82H50" +
            // Doors and marble steps
            "M16 106V82H25V106M16 87H25M14 106H27V112M14 106V112M14 109H27" +
            "M40 106V86H48V106M40 90H48M38 106H50M38 106V112M38 109H50",
        door: inside(16, 87, 9, 19),
        window: inside(17, 40, 7, 12),
        away: [-49, 0],
        back: [-32, 0],
    },
    {
        city: "London",
        latitude: 42.98,
        longitude: -81.25,
        wide: 90,
        narrow: 86,
        // The tower of University College at Western University
        landmark:
            "M60 112V37H63V40H65V37H68V40H70V37H72M72 46V33H74V35H76V33H78V112M72 46H78M75 33V19M75 19H68V24H75" +
            "M64 61V52a2 2 0 0 1 4 0V61ZM70 61V52a2 2 0 0 1 4 0V61ZM68 66h2v5h-2ZM68 76h2v5h-2Z" +
            "M60 86H54V112M78 88H81V112",
        // School bus
        vehicle: (
            <>
                <path
                    className="filled"
                    d={
                        "M57 109V93Q57 91 59 91H74V98H79Q81 98 81 100V109Z" +
                        "M57 102H74M57 105H81M74 98V109" +
                        grid([59, 64, 69], [94], 3, 4)
                    }
                />
                <path className="filled" d={ring(63, 109, 2.5) + ring(76, 109, 2.5)} />
            </>
        ),
        // An Ontario cottage: a low roof with one gable in the middle
        home:
            box(8, 42, 5, 14) +
            box(43, 42, 5, 14) +
            box(3, 72, 50, 40) +
            "M0 72L9 52H47L56 72Z" +
            line([16, 72], [28, 44], [40, 72]),
        details:
            line([19, 72], [28, 51], [37, 72]) +
            "M25 70V63a3 3 0 0 1 6 0V70Z" +
            sashes([8, 39], [80], 9, 17) +
            // Front door and sidelights
            "M21 108V80H35V108M24 108V84H32V108M21 84H35M30 96V97M18 108H38V112M18 108V112M3 104H18M38 104H53",
        door: inside(24, 84, 8, 24),
        window: inside(8, 80, 9, 17),
        away: [-54, 0],
        back: [-29, 0],
    },
    {
        // Near U of T
        city: "Toronto",
        latitude: 43.66,
        longitude: -79.4,
        wide: 89,
        narrow: 84,
        // CN Tower
        landmark:
            "M72 112L74.5 45M79 112L76.5 45M71 39L73 45H78L80 39ZM71 39L72 36H79L80 39M74.5 36L75 22H76L76.5 36M75.5 22V4",
        // Bicycle
        vehicle: (
            <path
                d={
                    ring(62, 107, 5) +
                    ring(75, 107, 5) +
                    "M62 107L66 99H72L69 107ZM69 107L65 97M63 97H67M75 107L72 97H75"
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
            "M0 48H30M5 52V104M25 52V104M5 52H25M5 76H25M5 104H25M30 48V112" +
            sash(10, 56, 10, 15) +
            sash(10, 82, 10, 17) +
            sash(37, 54, 9, 14) +
            "M30 80L33 75H54M30 80H54M33 80V108M51 80V108M30 108H54" +
            "M37 108V85H46V108M37 90H46M43 98V99",
        door: inside(37, 90, 9, 18),
        window: inside(10, 56, 10, 15),
        away: [-45, 0],
        back: [-30, 0],
    },
    {
        // South Beach
        city: "Miami",
        latitude: 25.78,
        longitude: -80.13,
        wide: 90,
        narrow: 81,
        // Coconut palms
        landmark: palm(59, 64, 57) + palm(70, 38, 74),
        // Convertible
        vehicle: (
            <>
                <path
                    className="filled"
                    d="M53 109V102L54 99H60V101H70L78 102Q81 103 81 106V109ZM53 104H80M70 101L67 95M62 101V98H64"
                />
                <path className="filled" d={ring(59, 109, 2.5) + ring(75, 109, 2.5)} />
            </>
        ),
        // An Art Deco building: a stepped parapet and a fin up the middle
        home: `M0 ${GROUND}V42H12V38H36V42H48V${GROUND}Z` + box(21, 29, 6, 53),
        details:
            "M0 46H21M27 46H48M24 33V78" +
            // Windows, each under its shade
            grid([4, 31], [53, 69], 13, 9) +
            [53, 69].map((y) => `M10 ${y}v9M38 ${y}v9M2 ${y - 3}H19M29 ${y - 3}H46`).join("") +
            // Awning and doors
            "M0 82H48M3 88H45L47 93H1ZM20 112V93M28 112V93M5 112V93M43 112V93M24 93V112",
        door: inside(20, 93, 8, 19),
        window: inside(31, 53, 13, 9),
        away: [-49, 0],
        back: [-34, 0],
    },
    {
        // Kips Bay
        city: "New York",
        latitude: 40.74,
        longitude: -73.98,
        wide: 92,
        narrow: 122,
        // Empire State Building
        landmark:
            "M54 112V60H57V46H61V34H64V26H67L68 18L69 26H72V34H75V46H79V60H82V112M68 18V2M64 60V112M68 40V112M72 60V112",
        // Taxi
        vehicle: (
            <>
                <path
                    className="filled"
                    d={"M58 109V103L63 102L66 97H74L78 102L82 103V109ZM63 102H78M70 97V109" + box(68, 94, 4, 3)}
                />
                <path className="filled" d={ring(63, 109, 2.5) + ring(77, 109, 2.5)} />
            </>
        ),
        // A walk-up with a fire escape
        home: box(2, 18, 52, 94) + box(0, 12, 56, 6),
        details:
            repeat(8, (i) => `M${7 + i * 6} 12V18`) +
            // The windows stop at the fire escape's rails.
            sashes([7, 22, 39], [23, 43, 63], 9, 11) +
            "M2 84H54" +
            // Stoop, shop front and awning
            "M8 106V88H17V106M8 92H17M5 106H20V112M5 106V112M5 109H20M25 112V94M50 112V94M38 94V112M25 88H50L52 94H23Z",
        street:
            "M19 39H51M19 59H51M19 79H51M19 34H51M19 54H51M19 74H51M19 34V39M51 34V39M19 54V59M51 54V59M19 74V79M51 74V79" +
            "M27 39L44 59M44 59L27 79",
        door: inside(8, 92, 9, 14),
        window: inside(7, 43, 9, 11),
        away: [-54, 0],
        back: [-29, 0],
    },
    {
        // North Beach
        city: "San Francisco",
        latitude: 37.8,
        longitude: -122.41,
        wide: 101,
        narrow: 139,
        hill: HILL,
        earth: `${HILL}V${GROUND + 1}H0Z`,
        landmark:
            // Coit Tower
            "M68 64V20H80V62M69 20V16H79V20M68 31H80M72 62V34M76 61V34" +
            repeat(3, (i) => `M${70 + 3 * i} 29V24a1 1 0 0 1 2 0V29`) +
            // The trees of Telegraph Hill
            "M57 84C53 79 56 73 61 74C60 67 65 63 69 66C72 60 79 60 81 66C86 64 90 69 88 74C93 77 93 83 90 86C92 90 91 95 88 98" +
            "M61 80q3 -4 6 -1M68 73q3 -4 6 -1M77 72q3 -4 6 0M82 80q3 -3 5 0" +
            // Fog
            "M55 45H64M58 50H66M83 40H92M82 45H89",
        // Cable car
        vehicle: (
            <path
                className="filled"
                d={
                    onSlope([0, -1.5], [21, -1.5], [21, -7], [0, -7]) +
                    "Z" +
                    onSlope([1, -12], [20, -12], [18, -14.5], [3, -14.5]) +
                    "Z" +
                    [2, 6, 10.5, 15, 19].map((along) => onSlope([along, -7], [along, -12])).join("") +
                    [5, 16].map((along) => onSlope([along, -1.5], [along, 0])).join("")
                }
            />
        ),
        // A flat with a stacked bay under a deep cornice
        home: "M1 111.5V38H31V96.5Z" + box(0, 33, 32, 5),
        details:
            repeat(7, (i) => `M${4 + i * 4} 35v3`) +
            "M3 43H21V88H3ZM7 43V88M17 43V88M3 65H21M3 60H21M3 82H21M4 88L7 91H17L20 88" +
            sash(9, 46, 6, 11) +
            sash(9, 68, 6, 11) +
            sash(24, 46, 5, 11) +
            sash(24, 66, 5, 11) +
            // The door and garage, cut into the slope
            "M23 101V83H29V98M23 87H29M5 109.5V96H18V103M5 100H18" +
            // Handrail beside the steps
            "M72 84V76L92 104V112M78.5 93V85M85.5 103V95",
        door: "M23.5 87.5H28.5V97.8L23.5 100.3Z",
        window: inside(9, 46, 6, 11),
        // Down the hill, behind the house, and up again.
        away: [-27, 13.5],
        awayStays: true,
        back: [-27, 13.5],
    },
    {
        // Long Island City
        city: "New York",
        latitude: 40.74,
        longitude: -73.95,
        wide: 81,
        narrow: 80,
        // The Empire State Building again, across the river
        landmark:
            "M56 78V46H58V37H61V29H63V24H65L66 19L67 24H69V29H71V37H74V46H76V78M66 19V9M63 46V78M66 33V78M69 46V78",
        // Elevated train
        vehicle: (
            <path
                className="filled"
                d="M54 75V63Q54 60 57 60H80.5V75ZM56 63H60V68H56M64 75V63H69V75M74 75V63H79V75"
            />
        ),
        // A loft building
        home: box(0, 44, 50, 68),
        details:
            "M0 49H50M15 18H35M15 24H35" +
            [
                [4, 54], [19, 54], [34, 54],
                [4, 73], [19, 73], [34, 73],
                [4, 92], [34, 92],
            ]
                .map(([x, y]) => box(x, y, 12, 14) + `M${x} ${y + 7}h12M${x + 6} ${y}v14`)
                .join("") +
            "M20 112V92H30V112M20 96H30M17 92H33",
        // Water tower and the viaduct
        street:
            "M14 44L16 30M36 44L34 30M25 44V30M15 37H35M13 30H37M15 30V12M35 30V12M13 12L25 3L37 12Z" +
            "M50 78H82M50 82H82M64 82V112M68 82V112M64 88L58 82M68 88L74 82",
        door: inside(20, 96, 10, 16),
        window: inside(34, 54, 12, 14),
        // Off the end of the street
        away: [-52, 0],
        back: [-32, 0],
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
const LEG = 600;
const EASE_IN_OUT = "cubic-bezier(0.45, 0, 0.55, 1)";
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
// Between one vehicle setting off by itself and the next.
const QUIET = 7000;

const at = ([x, y]: Point) => `translate(${x}px, ${y}px)`;
const HERE = at([0, 0]);

// The pavement runs to the next scene, and just past its start.
const pavement = ({ hill = `M0 ${GROUND}` }: Scene, width: number) => `${hill}H${width + 2}`;

const isNarrow = () => window.matchMedia("(max-width: 619px)").matches;
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The street draws once per page load, not on every visit to the homepage.
let hasDrawn = false;

export default function LivedStreet() {
    const listRef = useRef<HTMLOListElement>(null);
    const vehicleRefs = useRef<(SVGGElement | null)[]>([]);
    const rides = useRef<(Animation | undefined)[]>([]);
    const [stage, setStage] = useState<"blank" | "drawing" | "drawn">(hasDrawn ? "drawn" : "blank");
    // For the doors and windows. Unknown until the page is in the browser, so that the server's markup matches.
    const [now, setNow] = useState<Date | null>(null);

    const isRiding = (i: number) => {
        const state = rides.current[i]?.playState;
        return state === "running" || state === "paused";
    };

    // Ride off out of sight, then come back to the same spot. A ride always finishes.
    const ride = (i: number) => {
        const vehicle = vehicleRefs.current[i];
        if (!vehicle || isRiding(i) || prefersReducedMotion()) return;
        const { away, awayStays, back, wide, narrow } = scenes[i];
        const next = awayStays ? 0 : isNarrow() ? narrow : wide;
        const hidden = at([next + away[0], away[1]]);
        rides.current[i] = vehicle.animate(
            [
                { offset: 0, transform: HERE, easing: EASE_IN_OUT },
                { offset: 0.45, transform: hidden },
                { offset: 0.45, transform: at(back) },
                { offset: 0.6, transform: at(back), easing: EASE_OUT },
                { offset: 1, transform: HERE },
            ],
            { duration: 3200 }
        );
    };

    useEffect(() => {
        setNow(new Date());
        const timer = window.setInterval(() => setNow(new Date()), 60000);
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
                    key={i}
                    className={now ? (isDark(scene, now) ? "is-night" : "is-day") : undefined}
                    style={{ "--scene": i, "--wide": scene.wide, "--narrow": scene.narrow } as React.CSSProperties}
                    onPointerEnter={() => ride(i)}
                >
                    <svg aria-hidden="true" viewBox="-0.5 -0.5 92 114">
                        <path className="landmark" d={scene.landmark} />
                        {scene.earth && <path className="earth" d={scene.earth} />}
                        <g ref={(element) => void (vehicleRefs.current[i] = element)}>{scene.vehicle}</g>
                        <path className="home" d={scene.home} />
                        <path className="amber door" d={scene.door} />
                        <path className="amber window" d={scene.window} />
                        <path className="details" d={scene.details} />
                        {scene.street && <path className="street" d={scene.street} />}
                        <path className="pavement wide" d={pavement(scene, scene.wide)} pathLength={1} />
                        <path className="pavement narrow" d={pavement(scene, scene.narrow)} pathLength={1} />
                    </svg>
                    <span className="caption">{scene.city}</span>
                </li>
            ))}
            <noscript>
                <style>{".lived-street.is-blank,.lived-street .door{opacity:1}"}</style>
            </noscript>
        </ol>
    );
}
