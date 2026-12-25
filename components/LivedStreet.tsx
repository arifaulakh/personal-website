"use client";

import { ReactNode, useEffect, useRef, useState } from "react";

// Every scene is drawn on a 92 by 114 grid, with the pavement at y 112.
// Whole numbers land on pixel centres because the viewBox starts at -0.5.
const GROUND = 112;
// The pavement runs on past the scene, under the gap and the start of the next one.
const FLAT = `M0 ${GROUND}H116`;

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
const sashes = (xs: number[], ys: number[], w: number, h: number) =>
    xs.map((x) => ys.map((y) => sash(x, y, w, h)).join("")).join("");
// A lit pane, inside the frame.
const pane = (x: number, y: number, w: number, h: number) => box(x + 0.5, y + 0.5, w - 1, h - 1);

// North Beach climbs a hill, then comes down as steps.
const HILL = `M0 ${GROUND}L56 84H72${"v4h3".repeat(7)}`;
// Points along the slope and straight out from it.
const onSlope = (...points: Point[]) =>
    line(
        ...points.map(([along, out]): Point => [
            Number((33 + along * 0.894 + out * 0.447).toFixed(1)),
            Number((95.5 - along * 0.447 + out * 0.894).toFixed(1)),
        ])
    );

type Scene = {
    city: string;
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
    // Where the vehicle is out of sight, relative to where it stands.
    away: Point;
    back: Point;
};

const scenes: Scene[] = [
    {
        city: "Philadelphia",
        latitude: 39.95,
        longitude: -75.16,
        pavement: FLAT,
        // Independence Hall
        landmark:
            box(62, 66, 20, 46) +
            box(64, 50, 16, 16) +
            ring(72, 58, 4.5) +
            "M66 50V36H78V50M69 50V43a3 3 0 0 1 6 0V50M67 36L69 28H75L77 36M69 28L72 14L75 28M72 14V6",
        // Trolley
        vehicle: (
            <>
                <path
                    className="filled"
                    d={
                        "M60 109V95Q60 93 62 93H90Q92 93 92 95V109Z" +
                        ring(67, 109, 2.5) +
                        ring(85, 109, 2.5) +
                        "M64 93L66 90H86L88 93M76 90L86 82M60 103H92" +
                        grid([63, 70, 77, 84], [96], 5, 4)
                    }
                />
                <path className="lights" d={grid([70.5, 77.5], [96.5], 4, 3)} />
            </>
        ),
        // Two rowhouses
        home: box(0, 34, 28, 78) + box(0, 30, 28, 4) + box(28, 44, 26, 68) + box(28, 40, 26, 4),
        details:
            sashes([4, 17], [40, 59], 7, 12) +
            sash(4, 82, 7, 14) +
            sashes([32, 43], [50, 67], 7, 11) +
            sash(32, 86, 7, 12) +
            "M0 77H28M28 82H54" +
            // Doors and marble steps
            "M16 106V82H25V106M16 87H25M14 106H27V112M14 106V112M14 109H27" +
            "M43 106V86H51V106M43 90H51M41 106H53V112M41 106V112M41 109H53",
        lights: pane(17, 40, 7, 12) + pane(43, 86, 8, 4),
        away: [52, 0],
        back: [-40, 0],
    },
    {
        city: "London",
        latitude: 42.98,
        longitude: -81.25,
        pavement: FLAT,
        // The tower of University College at Western University
        landmark:
            "M66 112V37H69V40H71V37H74V40H76V37H78M78 46V33H80V35H82V33H84V112M78 46H84M81 33V19M81 19H74V24H81" +
            "M70 61V52a2 2 0 0 1 4 0V61ZM76 61V52a2 2 0 0 1 4 0V61ZM74 66h2v5h-2ZM74 76h2v5h-2Z" +
            "M66 86H60V112M84 88H91V112M66 97H84M72 112V105a3 3 0 0 1 6 0V112",
        // School bus
        vehicle: (
            <>
                <path
                    className="filled"
                    d={
                        "M60 109V93Q60 91 62 91H83V98H90Q92 98 92 100V109Z" +
                        ring(67, 109, 2.5) +
                        ring(86, 109, 2.5) +
                        "M60 102H83M60 105H92M83 98V109" +
                        grid([62, 67, 72, 77], [94], 4, 4)
                    }
                />
                <path className="lights" d={grid([67.5, 72.5], [94.5], 3, 3)} />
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
        lights: pane(8, 80, 9, 17) + pane(24, 80, 8, 4),
        away: [52, 0],
        back: [-42, 0],
    },
    {
        // Near U of T
        city: "Toronto",
        latitude: 43.66,
        longitude: -79.4,
        pavement: FLAT,
        // CN Tower
        landmark:
            "M81 112L83.5 45M88 112L85.5 45M80 39L82 45H87L89 39ZM80 39L81 36H88L89 39M83.5 36L84 22H85L85.5 36M84.5 22V4",
        // Bicycle
        vehicle: (
            <path
                d={
                    ring(62, 106.5, 5.5) +
                    ring(76, 106.5, 5.5) +
                    "M62 106.5L66 98.5H73L69 106.5ZM69 106.5L65 96.5M63 96.5H67M76 106.5L72.5 96H75.5"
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
        lights: pane(10, 56, 10, 15) + pane(37, 85, 9, 5),
        away: [56, 0],
        back: [-30, 0],
    },
    {
        // Kips Bay
        city: "New York",
        latitude: 40.74,
        longitude: -73.98,
        pavement: FLAT,
        // Empire State Building
        landmark:
            "M62 112V60H65V46H69V34H72V26H75L76 18L77 26H80V34H83V46H87V60H90V112M76 18V2M72 60V112M76 40V112M80 60V112",
        // Taxi
        vehicle: (
            <>
                <path
                    className="filled"
                    d={
                        "M59 109V103L66 102L70 97H81L86 102L92 103V109Z" +
                        ring(65, 109, 2.5) +
                        ring(86, 109, 2.5) +
                        box(73, 94, 5, 3) +
                        "M66 102H86M76 97V109"
                    }
                />
                <path className="lights" d={box(73.5, 94.5, 4, 2)} />
            </>
        ),
        // A walk-up with a fire escape
        home: box(2, 18, 52, 94) + box(0, 12, 56, 6),
        details:
            repeat(8, (i) => `M${7 + i * 6} 12V18`) +
            sashes([7, 22, 39], [24, 44, 64], 9, 13) +
            "M2 84H54" +
            // Stoop, shop front and awning
            "M8 106V88H17V106M8 92H17M5 106H20V112M5 106V112M5 109H20M25 112V94M50 112V94M38 94V112M25 88H50L52 94H23Z",
        street:
            "M19 39H51M19 59H51M19 79H51M19 34H51M19 54H51M19 74H51M19 34V39M51 34V39M19 54V59M51 54V59M19 74V79M51 74V79" +
            "M27 39L44 59M44 59L27 79",
        lights: pane(39, 44, 9, 13) + pane(8, 88, 9, 4),
        away: [50, 0],
        back: [-41, 0],
    },
    {
        // North Beach
        city: "San Francisco",
        latitude: 37.8,
        longitude: -122.41,
        pavement: `${HILL}H116`,
        earth: `${HILL}V${GROUND + 1}H0Z`,
        // Coit Tower
        landmark: "M59 84V31H69V84M58 31H70V27H58ZM60 27V23H68V27M62 84V34M64 84V34M66 84V34",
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
        // A house on the hill
        home: `M0 ${GROUND}V48H27V98.5Z`,
        details:
            "M0 52H27" +
            repeat(6, (i) => `M${3.5 + i * 4} 48v4`) +
            // A bay with angled sides, and the door
            "M2 57H17V95H2ZM5 57V95M14 57V95M2 74H17M2 78H17" +
            sash(7, 60, 5, 11) +
            sash(7, 81, 5, 11) +
            sash(20, 60, 5, 11) +
            "M20 102V80H25V99.5M20 84H25" +
            // Handrail beside the steps
            "M72 84V76L92 104V112M78.5 93V85M85.5 103V95",
        lights: pane(7, 60, 5, 11),
        // Down the hill, behind the house, and up again.
        away: [-28, 14],
        back: [-28, 14],
    },
    {
        // Long Island City
        city: "New York",
        latitude: 40.74,
        longitude: -73.95,
        pavement: `M0 ${GROUND}H91.5`,
        // Elevated train
        vehicle: (
            <>
                <path
                    className="filled"
                    d="M55 75V63Q55 60 58 60H91.5V75ZM57 63H61V68H57M65 75V63H70V75M81 75V63H86V75"
                />
                <path className="lights" d={box(73.5, 64, 5, 4)} />
            </>
        ),
        // A loft building
        home: box(0, 44, 50, 68),
        details:
            "M0 49H50" +
            grid([4, 19, 34], [54, 73, 92], 12, 14) +
            repeat(3, (i) => repeat(3, (j) => `M${4 + 15 * i} ${61 + 19 * j}h12M${10 + 15 * i} ${54 + 19 * j}v14`)),
        // Water tower and the viaduct
        street:
            "M14 44L16 30M36 44L34 30M25 44V30M15 37H35M13 30H37M15 30V12M35 30V12M13 12L25 3L37 12ZM15 18H35M15 24H35" +
            "M50 78H91.5M50 82H91.5M70 82V112M74 82V112M70 88L64 82M74 88L80 82",
        lights: pane(34, 54, 12, 14),
        away: [40, 0],
        back: [-44, 0],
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

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The street draws once per page load, not on every visit to the homepage.
let hasDrawn = false;

export default function LivedStreet() {
    const listRef = useRef<HTMLOListElement>(null);
    const vehicleRefs = useRef<(SVGGElement | null)[]>([]);
    const rides = useRef<(Animation | undefined)[]>([]);
    const [stage, setStage] = useState<"blank" | "drawing" | "drawn">(hasDrawn ? "drawn" : "blank");
    // For the lights. Unknown until the page is in the browser, so that the server's markup matches.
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
                    className={now && isDark(scene, now) ? "is-dark" : undefined}
                    style={{ "--scene": i } as React.CSSProperties}
                    onPointerEnter={() => ride(i)}
                >
                    <svg aria-hidden="true" viewBox="-0.5 -0.5 92 114">
                        {scene.landmark && <path className="landmark" d={scene.landmark} />}
                        {scene.earth && <path className="earth" d={scene.earth} />}
                        <g ref={(element) => void (vehicleRefs.current[i] = element)}>{scene.vehicle}</g>
                        <path className="home" d={scene.home} />
                        <path className="lights" d={scene.lights} />
                        <path className="details" d={scene.details} />
                        {scene.street && <path className="street" d={scene.street} />}
                        <path className="pavement" d={scene.pavement} pathLength={1} />
                    </svg>
                    <span className="caption">{scene.city}</span>
                </li>
            ))}
            <noscript>
                <style>{".lived-street.is-blank{opacity:1}"}</style>
            </noscript>
        </ol>
    );
}
