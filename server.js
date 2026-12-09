var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/motion/variants.ts
function createWingStrokeVariant(delaySeconds, durationSeconds = MOTION_DURATION.wingStroke) {
  return {
    hidden: {
      pathLength: 0,
      opacity: 0
    },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          duration: durationSeconds,
          delay: delaySeconds,
          ease: EASE_OUT_EXPO
        },
        opacity: {
          duration: 0.2,
          delay: delaySeconds,
          ease: EASE_OUT_QUART
        }
      }
    }
  };
}
function createWingFillVariant(delaySeconds, targetOpacity = 1) {
  return {
    hidden: {
      opacity: 0
    },
    visible: {
      opacity: targetOpacity,
      transition: {
        duration: MOTION_DURATION.wingFill,
        delay: delaySeconds,
        ease: EASE_OUT_QUART
      }
    }
  };
}
function computeClampedTiltRadians(normalizedOffset, maxDegrees = 2.4) {
  const clamped = Math.max(-0.5, Math.min(0.5, normalizedOffset));
  const maxRad = maxDegrees * Math.PI / 180;
  return clamped * 2 * maxRad;
}
var EASE_OUT_EXPO, EASE_OUT_QUART, MAX_ALLOWED_TILT_DEG, MOTION_DURATION, REPLAY_VIEWPORT, REPLAY_VIEWPORT_HERO, REPLAY_VIEWPORT_ITEM, ONCE_VIEWPORT, activeRailTransition, revealGroup, revealLine, revealSection, pathDraw, wingChoreographyGroup, wingSpineFollowThroughVariant, hoverLift, serviceListVariants;
var init_variants = __esm({
  "src/motion/variants.ts"() {
    "use strict";
    EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
    EASE_OUT_QUART = [0.22, 1, 0.36, 1];
    MAX_ALLOWED_TILT_DEG = 2.4;
    MOTION_DURATION = {
      micro: 0.18,
      rail: 0.22,
      section: 0.54,
      line: 0.58,
      wingStroke: 0.82,
      wingFill: 0.52,
      conduit: 0.95
    };
    REPLAY_VIEWPORT = {
      once: true,
      amount: 0.2,
      margin: "0px 0px -6% 0px"
    };
    REPLAY_VIEWPORT_HERO = {
      once: true,
      amount: 0.18
    };
    REPLAY_VIEWPORT_ITEM = {
      once: true,
      amount: 0.15,
      margin: "0px 0px -4% 0px"
    };
    ONCE_VIEWPORT = {
      once: true,
      amount: 0.2
    };
    activeRailTransition = {
      duration: MOTION_DURATION.rail,
      ease: EASE_OUT_QUART
    };
    revealGroup = {
      hidden: {},
      visible: {
        transition: {
          staggerChildren: 0.07,
          delayChildren: 0.02
        }
      }
    };
    revealLine = {
      hidden: {
        y: "105%",
        opacity: 0
      },
      visible: {
        y: "0%",
        opacity: 1,
        transition: {
          duration: MOTION_DURATION.line,
          ease: EASE_OUT_EXPO
        }
      }
    };
    revealSection = {
      hidden: {
        opacity: 0,
        y: 12
      },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: MOTION_DURATION.section,
          ease: EASE_OUT_QUART
        }
      }
    };
    pathDraw = {
      hidden: {
        pathLength: 0,
        opacity: 0.25
      },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: {
          duration: MOTION_DURATION.conduit,
          ease: EASE_OUT_EXPO
        }
      }
    };
    wingChoreographyGroup = {
      hidden: {},
      visible: {
        transition: {
          staggerChildren: 0.08
        }
      }
    };
    wingSpineFollowThroughVariant = {
      hidden: {
        pathLength: 0,
        pathOffset: 0,
        opacity: 0
      },
      visible: {
        pathLength: [0, 0.24, 0],
        pathOffset: [0, 0.76, 1],
        opacity: [0, 1, 0],
        transition: {
          duration: 0.95,
          delay: 0.62,
          ease: EASE_OUT_QUART
        }
      }
    };
    hoverLift = {
      whileHover: { y: -1.5, transition: { duration: MOTION_DURATION.micro, ease: EASE_OUT_QUART } },
      whileTap: { scale: 0.988, transition: { duration: 0.1, ease: EASE_OUT_QUART } }
    };
    serviceListVariants = {
      hidden: {},
      visible: {
        transition: {
          staggerChildren: 0.065
        }
      }
    };
  }
});

// src/components/brand/FlightlineMark.tsx
import { useId } from "react";
import { motion as motion2, useReducedMotion as useReducedMotion2 } from "motion/react";
import { jsx as jsx4, jsxs as jsxs2 } from "react/jsx-runtime";
function parseFlightlineSvgGrammar(pathData) {
  const tokens = pathData.replace(/,/g, " ").trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    throw new Error("Flightline SVG path cannot be empty.");
  }
  const commands = [];
  let i = 0;
  while (i < tokens.length) {
    const cmd = tokens[i];
    if (cmd === "M") {
      const x = Number(tokens[i + 1]);
      const y = Number(tokens[i + 2]);
      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        throw new Error(`Invalid M coordinate in Flightline path near token ${i}`);
      }
      commands.push({ type: "M", x, y });
      i += 3;
    } else if (cmd === "C") {
      const nums = tokens.slice(i + 1, i + 7).map(Number);
      if (nums.length < 6 || nums.some((n) => !Number.isFinite(n))) {
        throw new Error(`Invalid C cubic Bezier coordinates in Flightline path near token ${i}`);
      }
      commands.push({
        type: "C",
        c1x: nums[0],
        c1y: nums[1],
        c2x: nums[2],
        c2y: nums[3],
        x: nums[4],
        y: nums[5]
      });
      i += 7;
    } else if (cmd === "Z") {
      commands.push({ type: "Z" });
      i += 1;
    } else {
      throw new Error(
        `Unsupported SVG path command "${cmd}" in Flightline path. Only absolute M, C, and Z commands are supported.`
      );
    }
  }
  return commands;
}
var FLIGHTLINE_SVG_PATHS, FLIGHTLINE_STAGE_CALLOUTS, blade1StrokeVar, blade1FillVar, blade2StrokeVar, blade2FillVar, blade3StrokeVar, blade3FillVar, blade4StrokeVar, blade4FillVar, baseFinStrokeVar, baseFinFillVar, spineStrokeVar, spineFillVar, FlightlineMark;
var init_FlightlineMark = __esm({
  "src/components/brand/FlightlineMark.tsx"() {
    "use strict";
    init_variants();
    FLIGHTLINE_SVG_PATHS = {
      // Blade 1: Primary upper swept wing crest
      blade1Fill: "M 67.6 35.93 C 69.82 39.57, 69.86 44.28, 71.28 48.32 C 74.21 56.62, 78.84 66.1, 84.75 72.68 C 98.05 87.46, 113.98 100.22, 130.52 111.17 C 136.55 115.16, 142.96 118.41, 149.11 122.3 C 171.37 136.38, 193.53 150.52, 215.67 164.78 C 228.23 172.88, 242.41 179.79, 253.66 189.86 C 266.29 201.16, 278.06 214.32, 283.63 230.62 C 285.95 237.43, 286.8 244.6, 287.38 251.73 C 288.07 260.3, 287.93 270.63, 284.3 278.55 C 279.17 274.65, 273.58 270.86, 267.84 268.01 C 267.65 261.15, 269.04 254.7, 267.29 247.85 C 264.17 235.59, 257.17 227.21, 248.54 218.4 C 244.63 214.41, 240.71 210.16, 236.11 206.95 C 232.02 204.1, 227.64 201.52, 223.31 199.03 C 221.65 198.08, 219.51 197.39, 218.04 196.19 C 209.43 189.19, 199.55 183.58, 190.03 177.8 C 182.78 173.41, 175.92 168.37, 168.62 164.07 C 160.16 159.09, 151.32 154.7, 142.9 149.69 C 133.4 144.05, 124.02 137.41, 115 131.2 C 114.12 130.6, 112.96 130.69, 112.06 130.09 C 107.53 127.06, 103.39 123.01, 98.96 119.75 C 87.4 111.25, 75.55 99.49, 69.08 86.56 C 64.41 77.24, 63.89 65.87, 64.47 55.68 C 64.81 49.83, 64 40.76, 67.6 35.93 Z",
      blade1LeadingEdge: "M 67.6 35.93 C 69.82 39.57, 69.86 44.28, 71.28 48.32 C 74.2 56.6, 78.77 65.78, 84.54 72.44 C 102.49 93.17, 125.83 107.96, 148.84 122.13 C 171.34 135.98, 193.45 150.47, 215.67 164.78 C 227.05 172.12, 240.07 178.35, 250.5 187.15 C 264.43 198.91, 277.64 213.07, 283.63 230.62 C 286.45 238.9, 287.53 248.04, 287.62 256.75 C 287.69 264.02, 286.98 271.51, 284.49 278.38",
      // Blade 2: Second feather contour
      blade2Fill: "M 66.25 115.63 C 67.65 117.3, 68.04 121.07, 68.88 123.7 C 70.6 129.15, 72.53 134.84, 75.19 139.92 C 82.88 154.59, 95.52 167.57, 108.24 178.05 C 114.26 183, 120.96 186.49, 127.64 190.19 C 129.83 191.41, 131.81 193.29, 134.07 194.57 C 140.77 198.36, 147.87 201.56, 154.8 204.92 C 159.14 207.04, 163.45 209.29, 167.89 211.2 C 171.12 212.59, 174.64 213.62, 177.02 216.2 C 176.23 221.21, 174.83 226.06, 174.25 231.12 C 173.81 234.95, 174.01 239.18, 172.57 242.64 C 165.18 239.71, 158 236.09, 150.67 232.93 C 125.48 222.05, 98.9 209.62, 81.5 187.67 C 77.68 182.85, 73.84 178.43, 71.21 172.73 C 67.66 165.06, 65.47 156.14, 64.57 147.77 C 63.77 140.29, 63.96 132.65, 64.55 125.16 C 64.8 121.9, 64.66 118.54, 66.25 115.63 Z",
      blade2LeadingEdge: "M 66.25 115.63 C 67.65 117.3, 68.04 121.07, 68.88 123.7 C 70.6 129.15, 72.53 134.84, 75.19 139.92 C 80.8 150.62, 88.8 159.36, 97.34 167.77 C 101.94 172.29, 106.55 177.04, 111.82 180.78 C 116.94 184.41, 122.24 187.2, 127.64 190.19 C 129.93 191.46, 131.98 193.42, 134.36 194.73 C 142.18 199.05, 150.37 202.83, 158.4 206.73 C 162.78 208.85, 167.17 211, 171.69 212.81 C 173.03 213.35, 176.15 214.32, 176.82 215.75 C 177.67 217.55, 175.9 221.5, 175.48 223.4 C 174.12 229.65, 174.24 236.1, 172.97 242.33",
      // Blade 3: Third feather contour
      blade3Fill: "M 82.02 214.43 C 86.84 222.59, 90.65 231.19, 96.71 238.67 C 108.31 252.96, 124.36 262.6, 140.73 270.36 C 149.12 274.34, 158.58 277.2, 167.69 278.97 C 172.32 279.87, 178.87 279.55, 183.09 281.61 C 184.91 282.5, 186.42 285.86, 187.55 287.5 C 190.14 291.23, 192.63 295.04, 195.18 298.78 C 196.55 300.8, 198.44 301.77, 199.32 304.05 C 196.73 307.56, 191.04 307.33, 187 307.56 C 175.87 308.18, 164.48 306.88, 153.64 304.3 C 139.08 300.83, 123.17 294.62, 111.14 285.53 C 89.81 269.41, 78.87 240.67, 82.02 214.43 Z",
      blade3LeadingEdge: "M 82.02 214.43 C 86.84 222.59, 90.65 231.19, 96.71 238.67 C 108.39 253.06, 125.12 263.66, 141.96 270.92 C 150.25 274.49, 159.19 277.4, 168.08 279.04 C 171.68 279.71, 175.31 280.18, 178.91 280.81 C 180.25 281.04, 182.24 281, 183.37 281.78 C 184.71 282.69, 185.71 284.84, 186.64 286.16 C 188.8 289.26, 191.03 292.29, 193.15 295.42 C 195.03 298.21, 198.66 301.47, 199.18 304.51",
      // Blade 4 & Base Fin: Lower feathers
      blade4Fill: "M 114.91 318.7 C 135.28 328.46, 159.18 331.51, 181.59 332.52 C 193.91 333.08, 206.97 331.93, 219.15 333.85 C 223.59 334.55, 227.92 336.52, 232.15 337.96 C 243.38 341.8, 254.55 353.11, 257.97 364.39 C 259.16 368.29, 260.31 372.68, 259.07 376.49 C 247.6 360.02, 224.97 360.14, 206.91 359.92 C 187.04 359.67, 165.89 357.47, 147.23 350.34 C 140.53 347.78, 133.69 344.26, 128.21 339.64 C 125.28 337.17, 122.65 332.96, 120.46 329.81 C 118.22 326.59, 115.18 322.36, 114.91 318.7 Z",
      blade4LeadingEdge: "M 114.91 318.7 C 135.37 328.5, 159.51 331.63, 182.04 332.54 C 196.72 333.14, 212.77 331.37, 226.82 336.08 C 243.32 341.61, 261.63 356.71, 259.46 376.14",
      baseFinFill: "M 185.64 376.43 C 196.13 375.64, 207.62 374.9, 218.08 375.84 C 220.25 379.09, 221.97 382.78, 224.34 385.87 C 227.62 390.15, 232.21 393.62, 236.66 396.52 C 240.88 399.28, 246.43 400.37, 250.31 403.17 C 247.37 408.59, 242.9 416.67, 237.45 420.49 C 216.64 411.97, 194.44 397.73, 185.64 376.43 Z",
      baseFinLeadingEdge: "M 185.64 376.43 C 193.57 375.83, 201.52 376.24, 209.45 375.78 C 211.5 375.67, 213.57 375.81, 215.63 375.71 C 216.23 375.68, 217.57 375.41, 218.08 375.84 C 220.86 378.27, 222.1 382.95, 224.34 385.87 C 227.53 390.03, 231.74 392.46, 235.62 395.75 C 238.62 398.3, 242.84 400.27, 246.54 401.52 C 247.53 401.86, 250.48 402.09, 250.4 403.62 C 250.34 404.65, 248.11 406.66, 247.48 407.57 C 245.04 411.09, 242.7 414.69, 240.03 418.14",
      // Central S-Spine return
      sSpineFill: "M 193.75 209.6 C 198.72 210.66, 204.83 212.52, 208.81 215.75 C 208.52 219.54, 207.04 223.2, 206.66 227.04 C 205.88 234.73, 205.38 243.43, 207.4 250.97 C 208.81 256.27, 211.64 261.33, 214.48 265.98 C 217.89 271.57, 222.25 277.33, 227.2 281.64 C 234.91 288.37, 244.07 293.22, 252.06 299.57 C 258.45 304.65, 264.41 310.38, 270.17 316.16 C 274.02 320.02, 278.22 324.05, 281.07 328.69 C 286.7 337.87, 290.67 348.97, 292.5 359.58 C 293.91 367.78, 292.87 375.24, 291.23 383.3 C 289.42 392.25, 285.82 401.24, 280.68 408.78 C 278.31 412.27, 275.61 415.4, 273.09 418.77 C 269.4 423.71, 266.09 428.79, 260.87 432.26 C 257.04 430.7, 253 428.83, 249.81 426.14 C 252.95 419.33, 259.2 413.87, 262.89 407.21 C 273.51 388.04, 276.02 365.43, 264.72 345.93 C 255.24 329.56, 237.51 320.15, 223.29 308.53 C 206.48 294.79, 193 278.48, 188.61 256.71 C 187.5 251.24, 187.71 245.63, 187.67 240.08 C 187.63 232.89, 188.46 226.15, 190.18 219.18 C 190.99 215.91, 191.75 212.25, 193.75 209.6 Z",
      sSpineCenterline: "M 193.75 209.6 C 197.69 210.44, 201.47 211.94, 205.17 213.56 C 206.08 213.96, 208.45 214.71, 208.81 215.75 C 209.38 217.39, 207.99 220.1, 207.6 221.72 C 206.67 225.49, 206.31 229.45, 206.2 233.32 C 206.03 239, 205.97 245.06, 207.31 250.62 C 208.92 257.3, 212.88 263.94, 216.81 269.5 C 226.13 282.69, 239.32 289.8, 251.81 299.37 C 257.45 303.7, 262.56 308.78, 267.66 313.71 C 272.39 318.27, 277.63 323.09, 281.07 328.69 C 284.32 333.99, 286.61 339.92, 288.79 345.74 C 291.84 353.91, 294.11 363.35, 293.18 372.11 C 292.43 379.04, 291.17 386.64, 288.37 393.05 C 287.17 395.78, 286.51 398.9, 285.12 401.51 C 280.83 409.52, 274.93 416.53, 269.63 423.85"
    };
    FLIGHTLINE_STAGE_CALLOUTS = [
      {
        code: "01 / INTERFACES",
        label: "Web & Mobile Products",
        y: 136,
        leaderStartX: 232
      },
      {
        code: "02 / INTELLIGENCE",
        label: "APIs & AI Workflows",
        y: 254,
        leaderStartX: 294
      },
      {
        code: "03 / PHYSICAL EDGE",
        label: "Connected IoT Hardware",
        y: 368,
        leaderStartX: 300
      }
    ];
    blade1StrokeVar = createWingStrokeVariant(0.02, 0.84);
    blade1FillVar = createWingFillVariant(0.1, 1);
    blade2StrokeVar = createWingStrokeVariant(0.1, 0.76);
    blade2FillVar = createWingFillVariant(0.18, 1);
    blade3StrokeVar = createWingStrokeVariant(0.18, 0.72);
    blade3FillVar = createWingFillVariant(0.25, 1);
    blade4StrokeVar = createWingStrokeVariant(0.25, 0.68);
    blade4FillVar = createWingFillVariant(0.32, 1);
    baseFinStrokeVar = createWingStrokeVariant(0.31, 0.62);
    baseFinFillVar = createWingFillVariant(0.37, 1);
    spineStrokeVar = createWingStrokeVariant(0.36, 0.88);
    spineFillVar = createWingFillVariant(0.42, 1);
    FlightlineMark = ({
      variant = "hero",
      showCallouts = true,
      annotationOnly = false,
      compactStage = false,
      className = ""
    }) => {
      const uid = useId().replace(/:/g, "");
      const prefersReducedMotion = useReducedMotion2();
      if (variant === "slash") {
        return /* @__PURE__ */ jsxs2(
          "svg",
          {
            viewBox: "0 0 28 16",
            fill: "none",
            "aria-hidden": "true",
            className: `inline-block shrink-0 ${className}`,
            children: [
              /* @__PURE__ */ jsx4(
                "path",
                {
                  d: "M2 14C8.5 14 14 9.5 19.5 2H26C20 10.5 13.5 14 2 14Z",
                  fill: "currentColor"
                }
              ),
              /* @__PURE__ */ jsx4(
                "path",
                {
                  d: "M9 14C14 14 18.5 10.5 23 4.5",
                  stroke: "#7386D4",
                  strokeWidth: "1.35",
                  strokeLinecap: "round"
                }
              )
            ]
          }
        );
      }
      if (variant === "counterweight") {
        const gradId = `fl-counter-${uid}`;
        return /* @__PURE__ */ jsxs2(
          "svg",
          {
            viewBox: "48 24 276 420",
            fill: "none",
            "aria-hidden": "true",
            className: `w-full h-auto select-none pointer-events-none ${className}`,
            children: [
              /* @__PURE__ */ jsx4("defs", { children: /* @__PURE__ */ jsxs2("linearGradient", { id: gradId, x1: "64", y1: "36", x2: "294", y2: "432", gradientUnits: "userSpaceOnUse", children: [
                /* @__PURE__ */ jsx4("stop", { offset: "0", stopColor: "#F5F2FA", stopOpacity: "0.74" }),
                /* @__PURE__ */ jsx4("stop", { offset: "0.42", stopColor: "#7386D4", stopOpacity: "0.54" }),
                /* @__PURE__ */ jsx4("stop", { offset: "0.82", stopColor: "#8B5CF6", stopOpacity: "0.26" }),
                /* @__PURE__ */ jsx4("stop", { offset: "1", stopColor: "#6D28D9", stopOpacity: "0.08" })
              ] }) }),
              /* @__PURE__ */ jsx4("line", { x1: "48", y1: "432", x2: "320", y2: "432", stroke: "#252238", strokeWidth: "1" }),
              /* @__PURE__ */ jsx4("line", { x1: "308", y1: "28", x2: "308", y2: "438", stroke: "#252238", strokeWidth: "1" }),
              /* @__PURE__ */ jsx4("path", { d: FLIGHTLINE_SVG_PATHS.blade1Fill, fill: `url(#${gradId})` }),
              /* @__PURE__ */ jsx4(
                "path",
                {
                  d: FLIGHTLINE_SVG_PATHS.blade2Fill,
                  fill: "#7386D4",
                  fillOpacity: "0.22",
                  stroke: "#7386D4",
                  strokeOpacity: "0.48",
                  strokeWidth: "1"
                }
              ),
              /* @__PURE__ */ jsx4(
                "path",
                {
                  d: FLIGHTLINE_SVG_PATHS.blade3Fill,
                  fill: "#8B5CF6",
                  fillOpacity: "0.16",
                  stroke: "#8B5CF6",
                  strokeOpacity: "0.4",
                  strokeWidth: "1"
                }
              ),
              /* @__PURE__ */ jsx4(
                "path",
                {
                  d: FLIGHTLINE_SVG_PATHS.blade4Fill,
                  stroke: "#7386D4",
                  strokeOpacity: "0.38",
                  strokeWidth: "1"
                }
              ),
              /* @__PURE__ */ jsx4(
                "path",
                {
                  d: FLIGHTLINE_SVG_PATHS.baseFinFill,
                  fill: "#D9D5E3",
                  fillOpacity: "0.24"
                }
              ),
              /* @__PURE__ */ jsx4(
                "path",
                {
                  d: FLIGHTLINE_SVG_PATHS.sSpineFill,
                  fill: `url(#${gradId})`
                }
              ),
              /* @__PURE__ */ jsx4(
                "path",
                {
                  d: FLIGHTLINE_SVG_PATHS.sSpineCenterline,
                  stroke: "#F5F2FA",
                  strokeOpacity: "0.7",
                  strokeWidth: "1.4",
                  strokeLinecap: "round"
                }
              ),
              /* @__PURE__ */ jsx4("circle", { cx: "308", cy: "432", r: "3", fill: "#7386D4" })
            ]
          }
        );
      }
      const primaryGradId = `fl-hero-primary-${uid}`;
      const bladeGradId = `fl-hero-blade-${uid}`;
      const spineGradId = `fl-hero-spine-${uid}`;
      const heroViewBox = compactStage ? "44 24 276 424" : "0 0 520 468";
      return /* @__PURE__ */ jsxs2(
        "svg",
        {
          viewBox: heroViewBox,
          fill: "none",
          "aria-hidden": "true",
          className: `w-full h-auto select-none ${className}`,
          children: [
            /* @__PURE__ */ jsxs2("defs", { children: [
              /* @__PURE__ */ jsxs2("linearGradient", { id: primaryGradId, x1: "64", y1: "36", x2: "288", y2: "278", gradientUnits: "userSpaceOnUse", children: [
                /* @__PURE__ */ jsx4("stop", { offset: "0", stopColor: "#F5F2FA", stopOpacity: "0.95" }),
                /* @__PURE__ */ jsx4("stop", { offset: "0.42", stopColor: "#7386D4", stopOpacity: "0.76" }),
                /* @__PURE__ */ jsx4("stop", { offset: "0.8", stopColor: "#8B5CF6", stopOpacity: "0.52" }),
                /* @__PURE__ */ jsx4("stop", { offset: "1", stopColor: "#252238", stopOpacity: "0.2" })
              ] }),
              /* @__PURE__ */ jsxs2("linearGradient", { id: bladeGradId, x1: "64", y1: "115", x2: "199", y2: "307", gradientUnits: "userSpaceOnUse", children: [
                /* @__PURE__ */ jsx4("stop", { offset: "0", stopColor: "#D9D5E3", stopOpacity: "0.62" }),
                /* @__PURE__ */ jsx4("stop", { offset: "0.48", stopColor: "#7386D4", stopOpacity: "0.42" }),
                /* @__PURE__ */ jsx4("stop", { offset: "0.82", stopColor: "#8B5CF6", stopOpacity: "0.3" }),
                /* @__PURE__ */ jsx4("stop", { offset: "1", stopColor: "#12121A", stopOpacity: "0.14" })
              ] }),
              /* @__PURE__ */ jsxs2("linearGradient", { id: spineGradId, x1: "187", y1: "209", x2: "293", y2: "432", gradientUnits: "userSpaceOnUse", children: [
                /* @__PURE__ */ jsx4("stop", { offset: "0", stopColor: "#F5F2FA", stopOpacity: "0.96" }),
                /* @__PURE__ */ jsx4("stop", { offset: "0.44", stopColor: "#7386D4", stopOpacity: "0.86" }),
                /* @__PURE__ */ jsx4("stop", { offset: "0.84", stopColor: "#8B5CF6", stopOpacity: "0.62" }),
                /* @__PURE__ */ jsx4("stop", { offset: "1", stopColor: "#6D28D9", stopOpacity: "0.24" })
              ] })
            ] }),
            /* @__PURE__ */ jsx4(
              "line",
              {
                x1: compactStage ? "48" : "24",
                y1: "28",
                x2: compactStage ? "316" : "496",
                y2: "28",
                stroke: "#252238",
                strokeWidth: "1"
              }
            ),
            /* @__PURE__ */ jsx4(
              "line",
              {
                x1: compactStage ? "48" : "24",
                y1: "444",
                x2: compactStage ? "316" : "496",
                y2: "444",
                stroke: "#252238",
                strokeWidth: "1"
              }
            ),
            !compactStage && /* @__PURE__ */ jsx4("line", { x1: "342", y1: "28", x2: "342", y2: "444", stroke: "#1A1728", strokeWidth: "1" }),
            /* @__PURE__ */ jsx4(
              "path",
              {
                d: "M 74 28 C 144 108, 246 158, 298 228 C 314 252, 314 336, 286 436",
                stroke: "#7386D4",
                strokeOpacity: "0.28",
                strokeWidth: "1",
                strokeLinecap: "round"
              }
            ),
            /* @__PURE__ */ jsxs2(
              motion2.g,
              {
                "data-testid": "flightline-svg-wings",
                "data-hidden-by-3d": annotationOnly ? "true" : "false",
                variants: wingChoreographyGroup,
                initial: prefersReducedMotion ? false : "hidden",
                whileInView: "visible",
                viewport: REPLAY_VIEWPORT_HERO,
                className: `transition-opacity duration-300 ${annotationOnly ? "opacity-0 pointer-events-none" : "opacity-100"}`,
                children: [
                  /* @__PURE__ */ jsxs2("g", { children: [
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.blade1Fill,
                        fill: `url(#${primaryGradId})`,
                        variants: blade1FillVar
                      }
                    ),
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.blade1LeadingEdge,
                        stroke: "#F5F2FA",
                        strokeOpacity: "0.95",
                        strokeWidth: "1.5",
                        strokeLinecap: "round",
                        variants: blade1StrokeVar
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs2("g", { children: [
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.blade2Fill,
                        fill: `url(#${bladeGradId})`,
                        stroke: "#7386D4",
                        strokeOpacity: "0.68",
                        strokeWidth: "1.15",
                        strokeLinejoin: "round",
                        variants: blade2FillVar
                      }
                    ),
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.blade2LeadingEdge,
                        stroke: "#F5F2FA",
                        strokeOpacity: "0.84",
                        strokeWidth: "1.3",
                        strokeLinecap: "round",
                        variants: blade2StrokeVar
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs2("g", { children: [
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.blade3Fill,
                        fill: `url(#${bladeGradId})`,
                        stroke: "#8B5CF6",
                        strokeOpacity: "0.58",
                        strokeWidth: "1.1",
                        strokeLinejoin: "round",
                        variants: blade3FillVar
                      }
                    ),
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.blade3LeadingEdge,
                        stroke: "#7386D4",
                        strokeOpacity: "0.86",
                        strokeWidth: "1.25",
                        strokeLinecap: "round",
                        variants: blade3StrokeVar
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs2("g", { children: [
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.blade4Fill,
                        fill: "#7386D4",
                        fillOpacity: "0.26",
                        stroke: "#7386D4",
                        strokeOpacity: "0.58",
                        strokeWidth: "1.05",
                        strokeLinejoin: "round",
                        variants: blade4FillVar
                      }
                    ),
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.blade4LeadingEdge,
                        stroke: "#9BA9E8",
                        strokeOpacity: "0.8",
                        strokeWidth: "1.2",
                        strokeLinecap: "round",
                        variants: blade4StrokeVar
                      }
                    ),
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.baseFinFill,
                        fill: "#D9D5E3",
                        fillOpacity: "0.4",
                        variants: baseFinFillVar
                      }
                    ),
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.baseFinLeadingEdge,
                        stroke: "#D9D5E3",
                        strokeOpacity: "0.68",
                        strokeWidth: "1.1",
                        strokeLinecap: "round",
                        variants: baseFinStrokeVar
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs2("g", { children: [
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.sSpineFill,
                        fill: `url(#${spineGradId})`,
                        variants: spineFillVar
                      }
                    ),
                    /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.sSpineCenterline,
                        stroke: "#F5F2FA",
                        strokeOpacity: "0.94",
                        strokeWidth: "1.65",
                        strokeLinecap: "round",
                        variants: spineStrokeVar
                      }
                    ),
                    !prefersReducedMotion && /* @__PURE__ */ jsx4(
                      motion2.path,
                      {
                        d: FLIGHTLINE_SVG_PATHS.sSpineCenterline,
                        stroke: "#FFFFFF",
                        strokeWidth: "2.5",
                        strokeLinecap: "round",
                        variants: wingSpineFollowThroughVariant
                      }
                    )
                  ] })
                ]
              }
            ),
            showCallouts && !compactStage && /* @__PURE__ */ jsx4("g", { "data-testid": "flightline-svg-callouts", children: FLIGHTLINE_STAGE_CALLOUTS.map((node, index) => /* @__PURE__ */ jsxs2("g", { children: [
              /* @__PURE__ */ jsx4(
                "line",
                {
                  x1: node.leaderStartX,
                  y1: node.y,
                  x2: "358",
                  y2: node.y,
                  stroke: index === 1 ? "#8B5CF6" : "#7386D4",
                  strokeOpacity: "0.6",
                  strokeWidth: "1"
                }
              ),
              /* @__PURE__ */ jsx4(
                "circle",
                {
                  cx: "342",
                  cy: node.y,
                  r: "3.5",
                  fill: index === 1 ? "#7386D4" : "#050507",
                  stroke: index === 1 ? "#F5F2FA" : "#7386D4",
                  strokeWidth: index === 1 ? "1.5" : "1.75"
                }
              ),
              /* @__PURE__ */ jsx4(
                "text",
                {
                  x: "366",
                  y: node.y - 5,
                  fill: "#9BA9E8",
                  fontSize: "10",
                  fontWeight: "600",
                  letterSpacing: "1.3",
                  fontFamily: "Space Grotesk, system-ui, sans-serif",
                  children: node.code
                }
              ),
              /* @__PURE__ */ jsx4(
                "text",
                {
                  x: "366",
                  y: node.y + 13,
                  fill: "#F5F2FA",
                  fontSize: "12",
                  fontWeight: "500",
                  fontFamily: "Plus Jakarta Sans, system-ui, sans-serif",
                  children: node.label
                }
              )
            ] }, node.code)) })
          ]
        }
      );
    };
  }
});

// src/components/visual/FlightlineScene.tsx
var FlightlineScene_exports = {};
__export(FlightlineScene_exports, {
  CALLOUT_RAIL_X: () => CALLOUT_RAIL_X,
  CAMERA_FOV_DEG: () => CAMERA_FOV_DEG,
  CAMERA_Z: () => CAMERA_Z,
  FRUSTUM_HEIGHT: () => FRUSTUM_HEIGHT,
  FlightlineScene: () => FlightlineScene,
  MAX_ALLOWED_TILT_DEG: () => MAX_ALLOWED_TILT_DEG2,
  SAFE_STAGE_MAX_X: () => SAFE_STAGE_MAX_X,
  SAFE_STAGE_MAX_Y: () => SAFE_STAGE_MAX_Y,
  SAFE_STAGE_MIN_X: () => SAFE_STAGE_MIN_X,
  SAFE_STAGE_MIN_Y: () => SAFE_STAGE_MIN_Y,
  SCENE_SCALE: () => SCENE_SCALE,
  VIEWBOX_HEIGHT: () => VIEWBOX_HEIGHT,
  VIEWBOX_WIDTH: () => VIEWBOX_WIDTH,
  createShapesFromFlightlinePath: () => createShapesFromFlightlinePath,
  default: () => FlightlineScene_default,
  svgToScene: () => svgToScene,
  validateFlightlineSafeBounds: () => validateFlightlineSafeBounds
});
import { useEffect as useEffect3, useRef as useRef2 } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { jsx as jsx7 } from "react/jsx-runtime";
function isSoftwareWebGLContext(gl) {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}
function svgToScene(x, y) {
  const cx = VIEWBOX_WIDTH / 2;
  const cy = VIEWBOX_HEIGHT / 2;
  return [(x - cx) * SCENE_SCALE, (cy - y) * SCENE_SCALE];
}
function createShapesFromFlightlinePath(pathData) {
  const commands = parseFlightlineSvgGrammar(pathData);
  const shapePath = new THREE.ShapePath();
  for (const cmd of commands) {
    if (cmd.type === "M") {
      const [sx, sy] = svgToScene(cmd.x, cmd.y);
      shapePath.moveTo(sx, sy);
    } else if (cmd.type === "C") {
      const [c1x, c1y] = svgToScene(cmd.c1x, cmd.c1y);
      const [c2x, c2y] = svgToScene(cmd.c2x, cmd.c2y);
      const [ex, ey] = svgToScene(cmd.x, cmd.y);
      shapePath.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey);
    } else if (cmd.type === "Z") {
      if (shapePath.currentPath) {
        shapePath.currentPath.closePath();
      }
    }
  }
  return shapePath.toShapes();
}
function validateFlightlineSafeBounds(box, maxTiltDegrees = MAX_ALLOWED_TILT_DEG2) {
  const [safeMinX, safeMaxY] = svgToScene(SAFE_STAGE_MIN_X, SAFE_STAGE_MIN_Y);
  const [safeMaxX, safeMinY] = svgToScene(SAFE_STAGE_MAX_X, SAFE_STAGE_MAX_Y);
  const [calloutRailX] = svgToScene(CALLOUT_RAIL_X, SAFE_STAGE_MAX_Y);
  const tiltRad = Math.abs(maxTiltDegrees) * Math.PI / 180;
  const maxAbsZ = Math.max(Math.abs(box.min.z), Math.abs(box.max.z), 0.02);
  const rotationMargin = Math.sin(tiltRad) * maxAbsZ + (1 - Math.cos(tiltRad)) * 1.2;
  const minX = box.min.x - rotationMargin;
  const maxX = box.max.x + rotationMargin;
  const minY = box.min.y - rotationMargin;
  const maxY = box.max.y + rotationMargin;
  const valid = minX >= safeMinX - 0.01 && maxX <= safeMaxX + 0.01 && maxX < calloutRailX && minY >= safeMinY - 0.01 && maxY <= safeMaxY + 0.01;
  return {
    valid,
    minX,
    maxX,
    minY,
    maxY,
    safeMinX,
    safeMaxX,
    safeMinY,
    safeMaxY,
    calloutRailX
  };
}
var VIEWBOX_WIDTH, VIEWBOX_HEIGHT, CAMERA_FOV_DEG, CAMERA_Z, FRUSTUM_HEIGHT, SCENE_SCALE, SAFE_STAGE_MIN_X, SAFE_STAGE_MAX_X, SAFE_STAGE_MIN_Y, SAFE_STAGE_MAX_Y, CALLOUT_RAIL_X, MAX_ALLOWED_TILT_DEG2, FlightlineScene, FlightlineScene_default;
var init_FlightlineScene = __esm({
  "src/components/visual/FlightlineScene.tsx"() {
    "use strict";
    init_FlightlineMark();
    VIEWBOX_WIDTH = 520;
    VIEWBOX_HEIGHT = 468;
    CAMERA_FOV_DEG = 24;
    CAMERA_Z = 6.5;
    FRUSTUM_HEIGHT = 2 * CAMERA_Z * Math.tan(CAMERA_FOV_DEG * Math.PI / 360);
    SCENE_SCALE = FRUSTUM_HEIGHT / VIEWBOX_HEIGHT;
    SAFE_STAGE_MIN_X = 44;
    SAFE_STAGE_MAX_X = 320;
    SAFE_STAGE_MIN_Y = 28;
    SAFE_STAGE_MAX_Y = 444;
    CALLOUT_RAIL_X = 342;
    MAX_ALLOWED_TILT_DEG2 = 2.4;
    FlightlineScene = ({
      tiltTargetRef,
      wakeSceneRef,
      onReady,
      onFallback
    }) => {
      const containerRef = useRef2(null);
      const onReadyRef = useRef2(onReady);
      const onFallbackRef = useRef2(onFallback);
      onReadyRef.current = onReady;
      onFallbackRef.current = onFallback;
      useEffect3(() => {
        const container = containerRef.current;
        if (!container) return;
        let renderer = null;
        try {
          renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "low-power"
          });
        } catch {
          onFallbackRef.current?.();
          return;
        }
        const gl = renderer.getContext();
        if (!gl) {
          renderer.dispose();
          onFallbackRef.current?.();
          return;
        }
        const isSoftwareGl = isSoftwareWebGLContext(gl);
        const computeAdaptiveDpr = () => {
          if (isSoftwareGl || window.innerWidth < 768) {
            return 1;
          }
          return Math.min(window.devicePixelRatio || 1, 1.5);
        };
        renderer.setPixelRatio(computeAdaptiveDpr());
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        renderer.shadowMap.enabled = false;
        const width = container.clientWidth || 468;
        const height = container.clientHeight || 421;
        renderer.setSize(width, height, false);
        const canvas = renderer.domElement;
        canvas.setAttribute("aria-hidden", "true");
        canvas.className = "w-full h-full block pointer-events-none select-none";
        container.appendChild(canvas);
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, width / height, 0.1, 30);
        camera.position.set(0, 0, CAMERA_Z);
        let envTexture = null;
        try {
          const pmremGenerator = new THREE.PMREMGenerator(renderer);
          const roomEnv = new RoomEnvironment();
          envTexture = pmremGenerator.fromScene(roomEnv, 0.04).texture;
          scene.environment = envTexture;
          roomEnv.traverse((obj) => {
            const mesh = obj;
            mesh.geometry?.dispose?.();
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m) => m.dispose?.());
            } else {
              mesh.material?.dispose?.();
            }
          });
          pmremGenerator.dispose();
        } catch {
        }
        const rootGroup = new THREE.Group();
        const meshGroup = new THREE.Group();
        rootGroup.add(meshGroup);
        scene.add(rootGroup);
        const geometriesToDispose = [];
        const materialsToDispose = [];
        const satinTitaniumFaceMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#383446"),
          metalness: 0.86,
          roughness: 0.24,
          emissive: new THREE.Color("#130E20"),
          emissiveIntensity: 0.06
        });
        const porcelainChamferMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#EAE6F5"),
          metalness: 0.92,
          roughness: 0.16,
          emissive: new THREE.Color("#3B1F70"),
          emissiveIntensity: 0.16
        });
        const matteObsidianFaceMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#1E1A2B"),
          metalness: 0.58,
          roughness: 0.4,
          emissive: new THREE.Color("#0F0B1A"),
          emissiveIntensity: 0.05
        });
        const irisChamferMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#C4B5FD"),
          metalness: 0.88,
          roughness: 0.2,
          emissive: new THREE.Color("#4C1D95"),
          emissiveIntensity: 0.16
        });
        const aetherIrisChamferMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#7386D4"),
          metalness: 0.9,
          roughness: 0.18,
          emissive: new THREE.Color("#23326A"),
          emissiveIntensity: 0.2
        });
        const spinePolishedFaceMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#282542"),
          metalness: 0.9,
          roughness: 0.18,
          emissive: new THREE.Color("#2A2156"),
          emissiveIntensity: 0.14
        });
        materialsToDispose.push(
          satinTitaniumFaceMat,
          porcelainChamferMat,
          matteObsidianFaceMat,
          irisChamferMat,
          aetherIrisChamferMat,
          spinePolishedFaceMat
        );
        const baseDepth = 0.016;
        const extrudeSettings = {
          depth: baseDepth,
          bevelEnabled: true,
          bevelSegments: 3,
          steps: 1,
          bevelSize: 18e-4,
          bevelThickness: 24e-4,
          curveSegments: 36
        };
        const ribbonLayers = [
          {
            fillPath: FLIGHTLINE_SVG_PATHS.blade1Fill,
            zCenter: 8e-3,
            materials: [satinTitaniumFaceMat, porcelainChamferMat]
          },
          {
            fillPath: FLIGHTLINE_SVG_PATHS.blade2Fill,
            zCenter: 3e-3,
            materials: [matteObsidianFaceMat, aetherIrisChamferMat]
          },
          {
            fillPath: FLIGHTLINE_SVG_PATHS.blade3Fill,
            zCenter: -2e-3,
            materials: [matteObsidianFaceMat, irisChamferMat]
          },
          {
            fillPath: FLIGHTLINE_SVG_PATHS.blade4Fill,
            zCenter: -6e-3,
            materials: [satinTitaniumFaceMat, aetherIrisChamferMat]
          },
          {
            fillPath: FLIGHTLINE_SVG_PATHS.baseFinFill,
            zCenter: -0.01,
            materials: [matteObsidianFaceMat, irisChamferMat]
          },
          {
            fillPath: FLIGHTLINE_SVG_PATHS.sSpineFill,
            zCenter: 0.012,
            materials: [spinePolishedFaceMat, aetherIrisChamferMat],
            depth: 0.018
          }
        ];
        for (const layer of ribbonLayers) {
          const layerDepth = layer.depth ?? baseDepth;
          const shapes = createShapesFromFlightlinePath(layer.fillPath);
          const geom = new THREE.ExtrudeGeometry(shapes, {
            ...extrudeSettings,
            depth: layerDepth
          });
          geom.computeVertexNormals();
          geometriesToDispose.push(geom);
          const mesh = new THREE.Mesh(geom, layer.materials);
          mesh.position.z = layer.zCenter - layerDepth / 2;
          meshGroup.add(mesh);
        }
        const fittedBox = new THREE.Box3().setFromObject(rootGroup);
        const boundsCheck = validateFlightlineSafeBounds(fittedBox, MAX_ALLOWED_TILT_DEG2);
        container.dataset.boundsValid = String(boundsCheck.valid);
        const stageElement = container.closest('[data-testid="flightline-hero-stage"]');
        if (stageElement) {
          stageElement.dataset.boundsValid = String(boundsCheck.valid);
        }
        if (!boundsCheck.valid) {
          envTexture?.dispose();
          geometriesToDispose.forEach((geometry) => geometry.dispose());
          materialsToDispose.forEach((material) => material.dispose());
          renderer.dispose();
          if (canvas.parentNode === container) {
            container.removeChild(canvas);
          }
          onFallbackRef.current?.();
          return;
        }
        const hemiLight = new THREE.HemisphereLight("#F2EFFA", "#0D0A14", 1.05);
        scene.add(hemiLight);
        const studioKeyLight = new THREE.DirectionalLight("#F5F2FA", 2.95);
        studioKeyLight.position.set(-2.2, 2.6, 3.8);
        scene.add(studioKeyLight);
        const aetherIrisRimLight = new THREE.DirectionalLight("#7386D4", 1.9);
        aetherIrisRimLight.position.set(1.9, 1.8, 2.9);
        scene.add(aetherIrisRimLight);
        const violetRimLight = new THREE.DirectionalLight("#8B5CF6", 2);
        violetRimLight.position.set(2.6, -1.3, 2.4);
        scene.add(violetRimLight);
        const sweepLight = new THREE.PointLight("#E8ECFF", 4.1, 5.5, 1.5);
        sweepLight.position.set(-0.55, 0.38, 1.35);
        scene.add(sweepLight);
        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }
        let sweepStartTime = performance.now();
        const SWEEP_DURATION_MS = isSoftwareGl ? 0 : 1800;
        let currentRotX = 0;
        let currentRotY = 0;
        let lastTime = sweepStartTime;
        let isVisible = true;
        let isTabVisible = document.visibilityState === "visible";
        let frameId = null;
        let contextLost = false;
        let hasRenderedFirstFrame = false;
        const renderFrame = (now) => {
          frameId = null;
          if (!renderer || contextLost || !isVisible || !isTabVisible) return;
          const dt = Math.min(0.1, Math.max(1e-3, (now - lastTime) / 1e3));
          lastTime = now;
          const elapsed = now - sweepStartTime;
          const sweepProgress = SWEEP_DURATION_MS > 0 ? Math.min(1, elapsed / SWEEP_DURATION_MS) : 1;
          const easedSweep = 1 - Math.pow(1 - sweepProgress, 3);
          sweepLight.position.set(
            -1.05 + easedSweep * 1.15,
            0.85 - easedSweep * 1.15,
            1.35
          );
          sweepLight.intensity = 4.2 - easedSweep * 1.7;
          const targetX = tiltTargetRef.current.x;
          const targetY = tiltTargetRef.current.y;
          if (isSoftwareGl) {
            currentRotX = targetX;
            currentRotY = targetY;
          } else {
            currentRotX = THREE.MathUtils.damp(currentRotX, targetX, 9, dt);
            currentRotY = THREE.MathUtils.damp(currentRotY, targetY, 9, dt);
          }
          rootGroup.rotation.x = currentRotX;
          rootGroup.rotation.y = currentRotY;
          renderer.render(scene, camera);
          if (!hasRenderedFirstFrame) {
            hasRenderedFirstFrame = true;
            onReadyRef.current?.();
          }
          const tiltDelta = isSoftwareGl ? 0 : Math.abs(targetX - currentRotX) + Math.abs(targetY - currentRotY);
          if (sweepProgress < 1 || tiltDelta > 5e-4) {
            frameId = window.requestAnimationFrame(renderFrame);
          }
        };
        const scheduleRender = () => {
          if (frameId === null && !contextLost && isVisible && isTabVisible) {
            frameId = window.requestAnimationFrame(renderFrame);
          }
        };
        wakeSceneRef.current = scheduleRender;
        renderFrame(performance.now());
        const updateSize = () => {
          if (!container || !renderer || contextLost) return;
          const nextW = container.clientWidth || 468;
          const nextH = container.clientHeight || 421;
          camera.aspect = nextW / nextH;
          camera.updateProjectionMatrix();
          renderer.setPixelRatio(computeAdaptiveDpr());
          renderer.setSize(nextW, nextH, false);
          scheduleRender();
        };
        let resizeObserver = null;
        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(() => {
            updateSize();
          });
          resizeObserver.observe(container);
        }
        const handleVisibilityChange = () => {
          isTabVisible = document.visibilityState === "visible";
          if (isTabVisible) {
            lastTime = performance.now();
            scheduleRender();
          } else if (frameId !== null) {
            window.cancelAnimationFrame(frameId);
            frameId = null;
          }
        };
        const handleContextLost = (event) => {
          event.preventDefault();
          contextLost = true;
          if (frameId !== null) {
            window.cancelAnimationFrame(frameId);
            frameId = null;
          }
          const stageEl = container.closest('[data-testid="flightline-hero-stage"]');
          if (stageEl) {
            stageEl.setAttribute("data-scene-mode", "svg-fallback");
            stageEl.setAttribute("data-bounds-valid", "false");
          }
          onFallbackRef.current?.();
        };
        const handleContextRestored = () => {
          onFallbackRef.current?.();
        };
        let intersectionObserver = null;
        if (typeof IntersectionObserver !== "undefined") {
          intersectionObserver = new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              const wasVisible = isVisible;
              isVisible = entry.isIntersecting;
              if (isVisible) {
                const now = performance.now();
                lastTime = now;
                if (!wasVisible) {
                  sweepStartTime = now;
                }
                scheduleRender();
              } else if (frameId !== null) {
                window.cancelAnimationFrame(frameId);
                frameId = null;
              }
            },
            { threshold: 0.08 }
          );
          intersectionObserver.observe(container);
        }
        window.addEventListener("resize", updateSize);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        canvas.addEventListener("webglcontextlost", handleContextLost, false);
        canvas.addEventListener("webglcontextrestored", handleContextRestored, false);
        return () => {
          wakeSceneRef.current = null;
          if (frameId !== null) {
            window.cancelAnimationFrame(frameId);
          }
          window.removeEventListener("resize", updateSize);
          document.removeEventListener("visibilitychange", handleVisibilityChange);
          canvas.removeEventListener("webglcontextlost", handleContextLost);
          canvas.removeEventListener("webglcontextrestored", handleContextRestored);
          resizeObserver?.disconnect();
          intersectionObserver?.disconnect();
          envTexture?.dispose();
          for (const geom of geometriesToDispose) {
            geom.dispose();
          }
          for (const mat of materialsToDispose) {
            mat.dispose();
          }
          renderer?.dispose();
          if (canvas.parentNode === container) {
            container.removeChild(canvas);
          }
        };
      }, [tiltTargetRef, wakeSceneRef]);
      return /* @__PURE__ */ jsx7(
        "div",
        {
          ref: containerRef,
          "data-testid": "flightline-webgl-mount",
          "aria-hidden": "true",
          className: "absolute inset-0 w-full h-full pointer-events-none select-none"
        }
      );
    };
    FlightlineScene_default = FlightlineScene;
  }
});

// server.ts
import "dotenv/config";
import fs from "node:fs";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import React11 from "react";
import { renderToString } from "react-dom/server";

// src/App.tsx
import { useEffect as useEffect7, useState as useState6 } from "react";
import { MotionConfig, motion as motion11, useReducedMotion as useReducedMotion12 } from "motion/react";

// src/components/site/Header.tsx
import { useEffect as useEffect2, useRef, useState as useState2 } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

// src/content/site.ts
var SITE_META = {
  brandName: "Skyars",
  tagline: "We Build Beyond the Bars",
  domain: "skyars.com",
  baseUrl: "https://skyars.com",
  email: "info@skyars.com",
  location: "Bhavnagar, Gujarat, India",
  heroHeadline: "Software, connected hardware, and workflow systems built around your business.",
  heroSubheadline: "Skyars partners with founders and operating teams to design, build, and maintain reliable web and mobile applications, connected IoT devices, and practical AI-assisted workflows."
};
var NAV_ITEMS = [
  { id: "home", label: "Home", href: "/" },
  { id: "services", label: "Services", href: "/services", sectionAnchor: "#services" },
  { id: "about", label: "About", href: "/about", sectionAnchor: "#about" },
  { id: "careers", label: "Careers", href: "/careers", sectionAnchor: "#careers" },
  { id: "contact", label: "Contact", href: "/contact", sectionAnchor: "#contact" }
];
var PAGE_METADATA = {
  "/": {
    path: "/",
    title: "Skyars \u2014 Software, IoT & Applied AI Engineering",
    description: "Skyars builds custom web and mobile software, connected IoT hardware systems, and practical AI automation from Bhavnagar, Gujarat.",
    canonicalUrl: "https://skyars.com/",
    robots: "index, follow"
  },
  "/services": {
    path: "/services",
    title: "Services & Capabilities \u2014 Skyars Engineering",
    description: "Explore Skyars engineering capabilities across web and mobile product development, connected IoT hardware systems, applied AI workflow automation, and rapid MVP scoping.",
    canonicalUrl: "https://skyars.com/services",
    robots: "index, follow"
  },
  "/about": {
    path: "/about",
    title: "About & Engineering Process \u2014 Skyars",
    description: "Learn how Skyars architects software, APIs, and embedded hardware under one roof in Bhavnagar, Gujarat\u2014from technical discovery to clean production handover.",
    canonicalUrl: "https://skyars.com/about",
    robots: "index, follow"
  },
  "/careers": {
    path: "/careers",
    title: "Careers & Engineering Internships \u2014 Skyars",
    description: "Join Skyars in Bhavnagar, Gujarat. View ongoing software, mobile, embedded IoT, and Python automation application tracks for early-career engineers and interns.",
    canonicalUrl: "https://skyars.com/careers",
    robots: "index, follow"
  },
  "/contact": {
    path: "/contact",
    title: "Start a Project Conversation \u2014 Skyars",
    description: "Discuss your web application, mobile product, connected IoT hardware, or workflow automation project with the Skyars engineering team in Bhavnagar.",
    canonicalUrl: "https://skyars.com/contact",
    robots: "index, follow"
  },
  "/privacy": {
    path: "/privacy",
    title: "Privacy & Data Handling \u2014 Skyars",
    description: "Review how Skyars handles project inquiry and career application submissions, email forwarding, transient runtime validation, and visitor privacy on skyars.com.",
    canonicalUrl: "https://skyars.com/privacy",
    robots: "index, follow"
  },
  "/404": {
    path: "/404",
    title: "Page Not Found (404) \u2014 Skyars",
    description: "The requested route could not be found on skyars.com. Return to the Skyars homepage, services, or project inquiry page.",
    canonicalUrl: "",
    robots: "noindex, nofollow"
  }
};
function getPageMetadataForHostname(meta, _hostname) {
  if (!meta.canonicalUrl) return meta;
  const canonicalUrl = new URL(meta.canonicalUrl);
  return {
    ...meta,
    canonicalUrl: `${SITE_META.baseUrl}${canonicalUrl.pathname}`
  };
}
var SERVICES = [
  {
    id: "web-mobile",
    title: "Web & Mobile Product Engineering",
    summary: "Custom web applications, customer portals, and cross-platform mobile apps designed around clear user journeys and maintainable codebases.",
    benefit: "Replace fragmented spreadsheets or legacy tools with a single, well-tested application your team and customers can rely on daily.",
    deliverables: [
      "Responsive web applications and internal operations dashboards",
      "Cross-platform iOS and Android applications (React Native / Flutter)",
      "Backend APIs, relational data modeling, and role-based access control"
    ],
    typicalScope: "New product builds, portal modernization, and API integrations",
    serviceAreaOption: "Web & Mobile Application",
    architectureLayer: "01 / INTERFACES & APPLICATION CORE",
    technicalStack: ["React & TypeScript", "React Native / Flutter", "Node.js & PostgreSQL", "REST & GraphQL APIs"],
    suitableFor: "Founders launching a customer-facing SaaS or marketplace product, and operations teams replacing manual spreadsheets or disconnected legacy software.",
    startingRequirements: "A description of the core user roles, the primary workflow or operational bottleneck to solve, and any existing databases or third-party APIs that must connect.",
    operationalSafeguards: "Role-based access controls, validated API schemas, automated database migrations, and staging environment verification before production release."
  },
  {
    id: "smart-iot",
    title: "Connected Hardware & IoT Systems",
    summary: "End-to-end engineering connecting embedded microcontrollers and industrial sensors to cloud dashboards and mobile control apps.",
    benefit: "Gain direct visibility and control over field equipment, environmental sensors, and smart hardware products without manual data collection.",
    deliverables: [
      "Embedded firmware for ESP32, STM32, and custom microcontroller boards",
      "MQTT, HTTP, and BLE device-to-cloud communication pipelines",
      "Enclosure CAD prototyping and monitoring interfaces"
    ],
    typicalScope: "Smart product prototypes, sensor networks, and equipment monitoring",
    serviceAreaOption: "Connected Hardware / IoT System",
    architectureLayer: "03 / PHYSICAL EDGE & TELEMETRY",
    technicalStack: ["ESP32 & STM32 (C / C++)", "MQTT, Modbus & BLE", "Sensor Interfacing", "Enclosure CAD Prototyping"],
    suitableFor: "Industrial operators needing machine or environmental telemetry, and hardware-enabled startups building connected devices with companion mobile or web apps.",
    startingRequirements: "Target sensors or equipment interfaces (such as Modbus, I2C, UART, or analog inputs), power and connectivity constraints (Wi-Fi, cellular, or BLE), and operating environment details.",
    operationalSafeguards: "Local buffering for intermittent connectivity, watchdog recovery timers, authenticated device provisioning, and clear boundaries between prototype hardware and certified mass manufacturing."
  },
  {
    id: "ai-automation",
    title: "Applied AI & Workflow Automation",
    summary: "Practical software automation, document extraction pipelines, and LLM-assisted tools integrated directly into your existing business software.",
    benefit: "Reduce repetitive manual data entry, triage, and reporting so your staff can focus on higher-judgment work.",
    deliverables: [
      "Automated data pipelines, webhook integrations, and scheduled jobs",
      "Document parsing, classification, and internal knowledge search tools",
      "Custom Python and TypeScript integration services with audit logging"
    ],
    typicalScope: "Back-office automation, internal search tools, and API orchestration",
    serviceAreaOption: "Applied AI & Workflow Automation",
    architectureLayer: "02 / INTELLIGENCE & WORKFLOWS",
    technicalStack: ["Python & FastAPI", "Document OCR & Parsing", "Webhook Orchestration", "Structured LLM Pipelines"],
    suitableFor: "Teams handling high volumes of structured or semi-structured documents (invoices, logs, intake forms), repetitive multi-system data entry, or internal knowledge lookup.",
    startingRequirements: "Representative sample documents or data payloads, the current manual step-by-step workflow, and the accuracy or review threshold required before an action is committed.",
    operationalSafeguards: "Deterministic schema validation around LLM outputs, human-in-the-loop review queues for low-confidence extractions, and full audit logging of automated actions."
  },
  {
    id: "mvp-scoping",
    title: "Product Scoping & Rapid Prototyping",
    summary: "Focused technical discovery and working MVPs built to validate product assumptions with real users before committing to a larger rollout.",
    benefit: "Clarify technical feasibility, architecture trade-offs, and delivery milestones early so your budget goes toward proven priorities.",
    deliverables: [
      "System architecture specification and database schema design",
      "Clickable UI workflows and core-feature functional MVP",
      "Deployment setup, source repository handover, and technical documentation"
    ],
    typicalScope: "Early-stage founder MVPs, proof-of-concept builds, and technical audits",
    serviceAreaOption: "Product Scoping / Rapid Prototype",
    architectureLayer: "04 / ARCHITECTURE & VALIDATION",
    technicalStack: ["System Architecture Specs", "Relational Schema Design", "Functional MVP Delivery", "Runbook & Code Handover"],
    suitableFor: "Early-stage founders validating a new product concept, or established businesses evaluating technical feasibility before committing to a multi-month build.",
    startingRequirements: "The core problem statement, target user persona, and the single most important hypothesis or workflow the prototype needs to prove.",
    operationalSafeguards: "Production-grade repository foundations rather than throwaway no-code prototypes, explicit milestone boundaries, and written architecture trade-off documentation."
  }
];
var ENGINEERING_FAQS = [
  {
    id: "faq-incomplete-specs",
    category: "scoping",
    question: "Do we need a finished technical specification before contacting Skyars?",
    answer: "No. Many engagements begin with an operational problem or rough product concept. During our initial Scope & Technical Discovery phase, we work directly with you to define user roles, data models, hardware interfaces, and a phased milestone plan before production development starts."
  },
  {
    id: "faq-code-ownership",
    category: "ownership",
    question: "Who owns the source code, firmware, and documentation after delivery?",
    answer: "You retain full ownership of the custom application code, database schemas, embedded firmware, and technical documentation produced for your engagement. Every delivery includes clean Git repository handover, environment configuration guides, and operational runbooks with no proprietary vendor lock-in."
  },
  {
    id: "faq-software-plus-hardware",
    category: "architecture",
    question: "Can Skyars build both the embedded IoT device firmware and the cloud/mobile application?",
    answer: "Yes. Our team in Bhavnagar architects microcontroller firmware (such as ESP32 and STM32 in C/C++), telemetry protocols (MQTT, HTTP, BLE, Modbus), backend APIs, and web or mobile dashboards together under one roof so hardware-to-cloud integration boundaries are tested end-to-end."
  },
  {
    id: "faq-ai-reliability",
    category: "architecture",
    question: "How do you prevent errors or hallucinations in AI-assisted business workflows?",
    answer: "We treat language models as bounded components inside deterministic software pipelines. Every AI workflow uses strict output schema validation, confidence checks, audit logging, and human-in-the-loop review states for high-impact business records rather than unverified autonomous actions."
  },
  {
    id: "faq-collaboration-model",
    category: "scoping",
    question: "How does communication work during an active engineering engagement?",
    answer: "You communicate directly with the engineers building your system rather than through intermediaries. We work in structured milestones with regular working demos deployed to a staging environment so you can inspect progress and provide feedback continuously."
  }
];
var ENGINEERING_PRINCIPLES = [
  {
    code: "01",
    title: "Direct Engineer-to-Operator Communication",
    description: "You speak directly with the engineers designing your database schema, writing your firmware, and building your UI\u2014never through layers of account managers."
  },
  {
    code: "02",
    title: "Screen, Server, and Hardware Under One Roof",
    description: "Because we build web portals, backend APIs, and embedded microcontroller firmware together in Bhavnagar, integration boundaries are solved before they become bottlenecks."
  },
  {
    code: "03",
    title: "Full Source Ownership & Clean Handover",
    description: "Every engagement includes clean repository structure, environment setup documentation, and operational runbooks so your team is never locked into proprietary black boxes."
  }
];
var PROCESS_STEPS = [
  {
    stepNumber: "01",
    title: "Scope & Technical Discovery",
    summary: "We start by reviewing your current workflow, business goals, and technical constraints. Together we define what needs to be built first and what can wait.",
    outcome: "Written scope document, architecture outline, and milestone plan."
  },
  {
    stepNumber: "02",
    title: "System & Interface Design",
    summary: "Before writing production code, we map out data models, API contracts, hardware interfaces, and screen flows so every edge case is addressed early.",
    outcome: "Approved data schema, screen layouts, and integration specification."
  },
  {
    stepNumber: "03",
    title: "Iterative Engineering",
    summary: "We build in structured milestones with regular working demos on a staging environment. You see real software progress and can provide direct feedback throughout.",
    outcome: "Tested application code, automated checks, and staging deployments."
  },
  {
    stepNumber: "04",
    title: "Launch & Clean Handover",
    summary: "We deploy to your production environment, verify operational readiness, and provide clear documentation\u2014whether we continue supporting you or hand off to your in-house team.",
    outcome: "Production release, repository ownership, and operational runbook."
  }
];
var CAREER_CATEGORIES = [
  "All",
  "Software",
  "Hardware & IoT",
  "AI & Automation"
];
var CAREER_OPENINGS = [
  {
    id: "fullstack-web-intern",
    title: "Full-Stack Web Engineering Intern / Junior Developer",
    category: "Software",
    location: "Bhavnagar, Gujarat (On-site / Hybrid)",
    engagement: "Internship / Early-Career Track",
    summary: "Work alongside our engineering team to build responsive React/TypeScript interfaces, REST APIs, and relational database schemas for client and internal projects.",
    focusAreas: ["React & TypeScript", "Node.js & PostgreSQL", "HTML/CSS Accessibility"]
  },
  {
    id: "mobile-app-intern",
    title: "Cross-Platform Mobile Development Intern",
    category: "Software",
    location: "Bhavnagar, Gujarat (On-site / Hybrid)",
    engagement: "Internship / Early-Career Track",
    summary: "Contribute to iOS and Android client applications, offline state handling, and hardware companion apps.",
    focusAreas: ["React Native or Flutter", "REST & BLE Integration", "Mobile UI Polish"]
  },
  {
    id: "iot-embedded-intern",
    title: "IoT & Embedded Systems Intern",
    category: "Hardware & IoT",
    location: "Bhavnagar, Gujarat (On-site)",
    engagement: "Internship / Practical Lab Track",
    summary: "Assist in prototyping microcontroller firmware, sensor interfacing, enclosure layouts, and MQTT device communication.",
    focusAreas: ["ESP32 / Arduino / C++", "Sensor Interfacing & PCB Basics", "MQTT & Serial Debugging"]
  },
  {
    id: "python-automation-intern",
    title: "Python & Workflow Automation Intern",
    category: "AI & Automation",
    location: "Bhavnagar, Gujarat (On-site / Hybrid)",
    engagement: "Internship / Early-Career Track",
    summary: "Build data processing scripts, API connectors, and practical LLM workflow utilities with clear validation and testing.",
    focusAreas: ["Python & FastAPI", "API & Webhook Integration", "Structured Data Extraction"]
  }
];
var SERVICE_AREA_OPTIONS = [
  "Web & Mobile Application",
  "Connected Hardware / IoT System",
  "Applied AI & Workflow Automation",
  "Product Scoping / Rapid Prototype",
  "General Technical Consultation"
];
var BUDGET_OPTIONS = [
  "To be discussed after initial scoping",
  "Focused Prototype / Small Engagement",
  "Full Product Build",
  "Ongoing Engineering Partnership"
];
var TIMELINE_OPTIONS = [
  "Exploring options / Flexible",
  "Starting within 2\u20134 weeks",
  "Immediate priority"
];

// src/components/site/Header.tsx
init_variants();

// src/router/Router.tsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

// src/seo/structuredData.ts
var ORG_ID = `${SITE_META.baseUrl}/#organization`;
function escapeHtmlAttribute(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function buildRouteStructuredData(routeKey, meta) {
  const siteOrigin = meta.canonicalUrl ? new URL(meta.canonicalUrl).origin : SITE_META.baseUrl;
  const websiteId = `${siteOrigin}/#website`;
  const organizationNode = {
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_META.brandName,
    url: `${SITE_META.baseUrl}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_META.baseUrl}/assets/aistudio/logo_c23009d2.png`
    },
    image: `${SITE_META.baseUrl}/og-card.png`,
    description: "Skyars is a technology agency and product engineering studio in Bhavnagar, Gujarat, India building custom web and mobile applications, connected IoT hardware systems, and practical AI workflow automation.",
    slogan: SITE_META.tagline,
    email: SITE_META.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bhavnagar",
      addressRegion: "Gujarat",
      addressCountry: "IN"
    },
    areaServed: [
      {
        "@type": "AdministrativeArea",
        name: "Gujarat, India"
      },
      {
        "@type": "Country",
        name: "India"
      }
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support and project inquiries",
      email: SITE_META.email,
      availableLanguage: ["English", "Hindi", "Gujarati"]
    },
    knowsAbout: [
      "Web Application Development",
      "Cross-Platform Mobile App Development",
      "Embedded Systems and IoT Firmware (ESP32, STM32)",
      "MQTT and Industrial Sensor Telemetry",
      "Applied AI and Workflow Automation",
      "Rapid MVP Prototyping and System Architecture"
    ]
  };
  const websiteNode = {
    "@type": "WebSite",
    "@id": websiteId,
    url: `${siteOrigin}/`,
    name: SITE_META.brandName,
    description: SITE_META.heroSubheadline,
    publisher: {
      "@id": ORG_ID
    },
    inLanguage: "en-IN"
  };
  if (routeKey === "/404") {
    return {
      "@context": "https://schema.org",
      "@graph": [organizationNode, websiteNode]
    };
  }
  const pageType = routeKey === "/about" ? "AboutPage" : routeKey === "/contact" ? "ContactPage" : "WebPage";
  const webpageId = `${meta.canonicalUrl}#webpage`;
  const breadcrumbId = `${meta.canonicalUrl}#breadcrumb`;
  const webpageNode = {
    "@type": pageType,
    "@id": webpageId,
    url: meta.canonicalUrl,
    name: meta.title,
    description: meta.description,
    isPartOf: {
      "@id": websiteId
    },
    about: {
      "@id": ORG_ID
    },
    inLanguage: "en-IN"
  };
  const graph = [organizationNode, websiteNode, webpageNode];
  if (routeKey !== "/") {
    const navMatch = NAV_ITEMS.find((item) => item.href === routeKey);
    const currentLabel = navMatch ? navMatch.label : routeKey === "/privacy" ? "Privacy & Data Handling" : meta.title;
    webpageNode.breadcrumb = { "@id": breadcrumbId };
    graph.push({
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${siteOrigin}/`
        },
        {
          "@type": "ListItem",
          position: 2,
          name: currentLabel,
          item: meta.canonicalUrl
        }
      ]
    });
  }
  if (routeKey === "/" || routeKey === "/services") {
    for (const service of SERVICES) {
      graph.push({
        "@type": "Service",
        "@id": `${siteOrigin}/services#${service.id}`,
        name: service.title,
        serviceType: service.serviceAreaOption,
        description: `${service.summary} ${service.benefit}`,
        url: `${siteOrigin}/services#${service.id}`,
        provider: {
          "@id": ORG_ID
        },
        areaServed: {
          "@type": "Country",
          name: "India"
        },
        audience: {
          "@type": "BusinessAudience",
          audienceType: service.suitableFor
        }
      });
    }
  }
  return {
    "@context": "https://schema.org",
    "@graph": graph
  };
}
function injectRouteHeadAndBodyHtml(templateHtml, meta, routeKey, renderedAppHtml = "") {
  const safeTitle = escapeHtmlAttribute(meta.title);
  const safeDesc = escapeHtmlAttribute(meta.description);
  const safeCanonical = escapeHtmlAttribute(meta.canonicalUrl);
  const safeRobots = escapeHtmlAttribute(meta.robots ?? "index, follow");
  const structuredData = buildRouteStructuredData(routeKey, meta);
  const jsonLdString = JSON.stringify(structuredData);
  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${safeRobots}" />`
  );
  if (routeKey === "/404" || !safeCanonical) {
    html = html.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, "");
    html = html.replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, "");
  } else {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${safeCanonical}" />`
    );
    html = html.replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${safeCanonical}" />`
    );
  }
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<script(?:\s+id="skyars-jsonld")?\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () => `<script id="skyars-jsonld" type="application/ld+json">${jsonLdString}</script>`
  );
  if (renderedAppHtml) {
    html = html.replace(
      /<div\s+id="root"\s*><\/div>/i,
      () => `<div id="root">${renderedAppHtml}</div>`
    );
  }
  return html;
}

// src/router/Router.tsx
import { jsx } from "react/jsx-runtime";
var KNOWN_ROUTES = [
  "/",
  "/services",
  "/about",
  "/careers",
  "/contact",
  "/privacy"
];
var LEGACY_HASH_TO_ROUTE = {
  "#services": { pathname: "/services", hash: "" },
  "#about": { pathname: "/about", hash: "" },
  "#process": { pathname: "/about", hash: "#process" },
  "#careers": { pathname: "/careers", hash: "" },
  "#contact": { pathname: "/contact", hash: "" },
  "#privacy": { pathname: "/privacy", hash: "" }
};
function resolveRouteLocation(rawPathname, rawSearch = "", rawHash = "") {
  const cleanPath = rawPathname.length > 1 && rawPathname.endsWith("/") ? rawPathname.replace(/\/+$/, "") : rawPathname || "/";
  if (cleanPath === "/process") {
    const meta = PAGE_METADATA["/about"];
    return {
      pathname: "/about",
      search: rawSearch,
      hash: rawHash || "#process",
      routeKey: "/about",
      redirectTo: `/about${rawSearch}${rawHash || "#process"}`,
      meta
    };
  }
  if (cleanPath === "/" && rawHash && rawHash in LEGACY_HASH_TO_ROUTE) {
    const mapped = LEGACY_HASH_TO_ROUTE[rawHash];
    const meta = PAGE_METADATA[mapped.pathname];
    return {
      pathname: mapped.pathname,
      search: rawSearch,
      hash: mapped.hash,
      routeKey: mapped.pathname,
      redirectTo: `${mapped.pathname}${rawSearch}${mapped.hash}`,
      meta
    };
  }
  if (KNOWN_ROUTES.includes(cleanPath)) {
    const routeKey = cleanPath;
    return {
      pathname: routeKey,
      search: rawSearch,
      hash: rawHash,
      routeKey,
      redirectTo: cleanPath !== rawPathname ? `${routeKey}${rawSearch}${rawHash}` : null,
      meta: PAGE_METADATA[routeKey]
    };
  }
  return {
    pathname: cleanPath,
    search: rawSearch,
    hash: rawHash,
    routeKey: "/404",
    redirectTo: null,
    meta: PAGE_METADATA["/404"]
  };
}
function applyDocumentMetadata(meta, routeKey = meta.path) {
  if (typeof document === "undefined") return;
  const routeMeta = getPageMetadataForHostname(
    meta,
    typeof window === "undefined" ? void 0 : window.location.hostname
  );
  document.title = routeMeta.title;
  const setMetaContent = (selector, attrName, attrValue, content) => {
    let el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attrName, attrValue);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  };
  setMetaContent('meta[name="description"]', "name", "description", routeMeta.description);
  setMetaContent('meta[property="og:title"]', "property", "og:title", routeMeta.title);
  setMetaContent('meta[property="og:description"]', "property", "og:description", routeMeta.description);
  setMetaContent('meta[name="twitter:title"]', "name", "twitter:title", routeMeta.title);
  setMetaContent('meta[name="twitter:description"]', "name", "twitter:description", routeMeta.description);
  setMetaContent('meta[name="robots"]', "name", "robots", routeMeta.robots ?? "index, follow");
  let canonicalEl = document.head.querySelector('link[rel="canonical"]');
  const ogUrlEl = document.head.querySelector('meta[property="og:url"]');
  if (routeKey === "/404" || !routeMeta.canonicalUrl) {
    canonicalEl?.remove();
    ogUrlEl?.remove();
  } else {
    setMetaContent('meta[property="og:url"]', "property", "og:url", routeMeta.canonicalUrl);
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", routeMeta.canonicalUrl);
  }
  let jsonLdEl = document.head.querySelector(
    'script#skyars-jsonld, script[type="application/ld+json"]'
  );
  if (!jsonLdEl) {
    jsonLdEl = document.createElement("script");
    jsonLdEl.id = "skyars-jsonld";
    jsonLdEl.type = "application/ld+json";
    document.head.appendChild(jsonLdEl);
  }
  jsonLdEl.textContent = JSON.stringify(buildRouteStructuredData(routeKey, routeMeta));
}
var RouterContext = createContext(null);
function readInitialLocation(initialUrl) {
  if (initialUrl) {
    const resolved2 = resolveRouteLocation(
      initialUrl.pathname,
      initialUrl.search ?? "",
      initialUrl.hash ?? ""
    );
    return {
      pathname: resolved2.pathname,
      search: resolved2.search,
      hash: resolved2.hash,
      routeKey: resolved2.routeKey,
      meta: resolved2.meta
    };
  }
  if (typeof window === "undefined") {
    return {
      pathname: "/",
      search: "",
      hash: "",
      routeKey: "/",
      meta: PAGE_METADATA["/"]
    };
  }
  const resolved = resolveRouteLocation(
    window.location.pathname,
    window.location.search,
    window.location.hash
  );
  if (resolved.redirectTo && typeof window.history?.replaceState === "function") {
    window.history.replaceState(null, "", resolved.redirectTo);
  }
  return {
    pathname: resolved.pathname,
    search: resolved.search,
    hash: resolved.hash,
    routeKey: resolved.routeKey,
    meta: resolved.meta
  };
}
var RouterProvider = ({ children, initialUrl }) => {
  const [state, setState] = useState(() => readInitialLocation(initialUrl));
  const scrollToHashOrTop = useCallback((hash, preserveScroll) => {
    if (typeof window === "undefined" || preserveScroll) return;
    if (hash && hash.length > 1) {
      const targetId = decodeURIComponent(hash.slice(1));
      const scrollTarget = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: "auto", block: "start" });
          return true;
        }
        return false;
      };
      if (!scrollTarget()) {
        window.requestAnimationFrame(() => {
          scrollTarget();
        });
      }
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);
  useEffect(() => {
    applyDocumentMetadata(state.meta, state.routeKey);
  }, [state.meta, state.routeKey]);
  useEffect(() => {
    if (state.hash) {
      scrollToHashOrTop(state.hash);
    }
  }, [scrollToHashOrTop, state.hash]);
  useEffect(() => {
    const handlePopState = () => {
      const next = readInitialLocation();
      setState(next);
      if (next.hash) {
        scrollToHashOrTop(next.hash);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [scrollToHashOrTop]);
  const navigate = useCallback(
    (to, options) => {
      if (typeof window === "undefined") return;
      if (to.startsWith("#") && !(to in LEGACY_HASH_TO_ROUTE)) {
        if (window.location.hash !== to) {
          window.history.pushState(null, "", `${window.location.pathname}${window.location.search}${to}`);
        }
        setState((prev) => ({ ...prev, hash: to }));
        scrollToHashOrTop(to, options?.preserveScroll);
        return;
      }
      const parsed = new URL(to, window.location.origin);
      const resolved = resolveRouteLocation(parsed.pathname, parsed.search, parsed.hash);
      const finalUrl = `${resolved.pathname}${resolved.search}${resolved.hash}`;
      const currentFullUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (finalUrl !== currentFullUrl) {
        if (options?.replace) {
          window.history.replaceState(null, "", finalUrl);
        } else {
          window.history.pushState(null, "", finalUrl);
        }
      }
      setState({
        pathname: resolved.pathname,
        search: resolved.search,
        hash: resolved.hash,
        routeKey: resolved.routeKey,
        meta: resolved.meta
      });
      scrollToHashOrTop(resolved.hash, options?.preserveScroll);
    },
    [scrollToHashOrTop]
  );
  const contextValue = useMemo(
    () => ({
      ...state,
      navigate
    }),
    [state, navigate]
  );
  return /* @__PURE__ */ jsx(RouterContext.Provider, { value: contextValue, children });
};
function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    return {
      pathname: "/",
      search: "",
      hash: "",
      routeKey: "/",
      meta: PAGE_METADATA["/"],
      navigate: (to) => {
        if (typeof window !== "undefined") {
          window.location.assign(to);
        }
      }
    };
  }
  return ctx;
}
function isInternalRouteHref(href) {
  if (!href) return false;
  if (href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http://") || href.startsWith("https://")) {
    return false;
  }
  return href.startsWith("/") || href.startsWith("#");
}
var RouteLink = ({ href, onClick, children, ...rest }) => {
  const { navigate } = useRouter();
  const handleClick = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || rest.target === "_blank" || !isInternalRouteHref(href)) {
      return;
    }
    event.preventDefault();
    navigate(href);
  };
  return /* @__PURE__ */ jsx("a", { href, onClick: handleClick, ...rest, children });
};

// src/components/site/Button.tsx
import { jsx as jsx2 } from "react/jsx-runtime";
var VARIANT_CLASSES = {
  primary: "bg-[var(--color-brand-purple)] text-[var(--color-void)] font-semibold border border-[var(--color-aether-iris)]/65 shadow-[inset_0_1px_0_rgba(115,134,212,0.45)] hover:bg-[var(--color-aether-iris-bright)] hover:border-[var(--color-aether-iris-bright)] active:bg-[var(--color-plum)] active:text-[var(--color-text)]",
  secondary: "bg-[var(--color-field)] text-[var(--color-text)] font-medium border border-[var(--color-iris-border)] hover:border-[var(--color-aether-iris)] hover:bg-[var(--color-iris-soft)]",
  ghost: "bg-transparent text-[var(--color-muted)] font-medium hover:text-[var(--color-text)] hover:bg-[var(--color-iris-soft)] border border-transparent"
};
var Button = (props) => {
  const { variant = "primary", className = "", children, ...rest } = props;
  const sharedClasses = `group inline-flex items-center justify-center gap-2.5 rounded-[2px] px-5 py-2.5 text-sm whitespace-nowrap shrink-0 tracking-[-0.01em] transition-colors duration-150 [&_svg]:transition-transform [&_svg]:duration-150 hover:[&_svg]:translate-x-0.5 disabled:opacity-50 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${className}`;
  if ("href" in rest && typeof rest.href === "string") {
    const anchorProps = rest;
    if (isInternalRouteHref(anchorProps.href)) {
      return /* @__PURE__ */ jsx2(RouteLink, { className: sharedClasses, ...anchorProps, children });
    }
    return /* @__PURE__ */ jsx2("a", { className: sharedClasses, ...anchorProps, children });
  }
  const buttonProps = rest;
  return /* @__PURE__ */ jsx2("button", { type: buttonProps.type ?? "button", className: sharedClasses, ...buttonProps, children });
};

// src/components/site/Header.tsx
import { Fragment, jsx as jsx3, jsxs } from "react/jsx-runtime";
var Header = () => {
  const prefersReducedMotion = useReducedMotion();
  const { routeKey, pathname } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState2(false);
  const toggleButtonRef = useRef(null);
  const mobileMenuRef = useRef(null);
  useEffect2(() => {
    setMobileMenuOpen(false);
  }, [pathname]);
  useEffect2(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);
  const handleMobileNavClick = () => {
    setMobileMenuOpen(false);
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx3("a", { href: "#main-content", className: "skip-link", children: "Skip to main content" }),
    /* @__PURE__ */ jsxs("header", { className: "sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)]/95", children: [
      /* @__PURE__ */ jsxs("div", { className: "site-container flex h-[4.5rem] items-center justify-between gap-8", children: [
        /* @__PURE__ */ jsx3(
          RouteLink,
          {
            href: "/",
            className: "inline-flex items-center py-1 text-[var(--color-text)] no-underline whitespace-nowrap shrink-0",
            "aria-label": `${SITE_META.brandName} home`,
            children: /* @__PURE__ */ jsx3(
              "img",
              {
                src: "/assets/aistudio/logo_c23009d2.png",
                alt: SITE_META.brandName,
                width: 148,
                height: 83,
                className: "h-9 sm:h-10 w-auto object-contain select-none -ml-1"
              }
            )
          }
        ),
        /* @__PURE__ */ jsx3("nav", { "aria-label": "Primary navigation", className: "hidden md:flex items-center gap-7 lg:gap-8", children: NAV_ITEMS.map((item) => {
          const isActive = routeKey === item.href;
          return /* @__PURE__ */ jsxs(
            RouteLink,
            {
              href: item.href,
              "aria-current": isActive ? "page" : void 0,
              className: `relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${isActive ? "text-[var(--color-text)]" : "text-[var(--color-muted)] hover:text-[var(--color-text)]"}`,
              children: [
                item.label,
                isActive && /* @__PURE__ */ jsx3(
                  motion.span,
                  {
                    layoutId: prefersReducedMotion ? void 0 : "header-active-slash",
                    transition: { duration: 0.24, ease: EASE_OUT_QUART },
                    "aria-hidden": "true",
                    className: "absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[var(--color-aether-iris)] to-[var(--color-brand-purple)] [clip-path:polygon(0_0,100%_0,calc(100%-4px)_100%,0_100%)]"
                  }
                )
              ]
            },
            item.id
          );
        }) }),
        /* @__PURE__ */ jsx3("div", { className: "hidden md:flex items-center gap-3 shrink-0", children: /* @__PURE__ */ jsxs(Button, { href: "/contact", variant: "primary", children: [
          "Start a project",
          /* @__PURE__ */ jsx3(ArrowUpRight, { className: "h-4 w-4", "aria-hidden": "true" })
        ] }) }),
        /* @__PURE__ */ jsx3(
          "button",
          {
            ref: toggleButtonRef,
            type: "button",
            "aria-expanded": mobileMenuOpen,
            "aria-controls": "mobile-navigation",
            "aria-label": mobileMenuOpen ? "Close navigation menu" : "Open navigation menu",
            onClick: () => setMobileMenuOpen((prev) => !prev),
            className: "inline-flex md:hidden items-center justify-center rounded-[2px] border border-[var(--color-iris-border)] bg-[var(--color-field)] p-2.5 text-[var(--color-text)] hover:border-[var(--color-aether-iris)] transition-colors duration-150",
            children: mobileMenuOpen ? /* @__PURE__ */ jsx3(X, { className: "h-5 w-5", "aria-hidden": "true" }) : /* @__PURE__ */ jsx3(Menu, { className: "h-5 w-5", "aria-hidden": "true" })
          }
        )
      ] }),
      /* @__PURE__ */ jsx3(AnimatePresence, { initial: false, children: mobileMenuOpen && /* @__PURE__ */ jsx3(
        motion.div,
        {
          id: "mobile-navigation",
          ref: mobileMenuRef,
          initial: prefersReducedMotion ? false : { opacity: 0, y: -6 },
          animate: { opacity: 1, y: 0 },
          exit: prefersReducedMotion ? void 0 : { opacity: 0, y: -6 },
          transition: { duration: 0.2, ease: EASE_OUT_QUART },
          className: "md:hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-[var(--color-border)] bg-[var(--color-field)]",
          children: /* @__PURE__ */ jsxs(
            "nav",
            {
              "aria-label": "Mobile navigation",
              className: "site-container flex flex-col py-5 gap-1.5",
              children: [
                NAV_ITEMS.map((item) => {
                  const isActive = routeKey === item.href;
                  return /* @__PURE__ */ jsxs(
                    RouteLink,
                    {
                      href: item.href,
                      onClick: handleMobileNavClick,
                      "aria-current": isActive ? "page" : void 0,
                      className: `flex items-center justify-between px-3 py-2.5 text-base font-medium rounded-[2px] transition-colors duration-150 ${isActive ? "text-[var(--color-text)] border border-[var(--color-iris-border)] bg-[var(--color-iris-soft)]" : "text-[var(--color-muted)] hover:text-[var(--color-text)]"}`,
                      children: [
                        /* @__PURE__ */ jsx3("span", { children: item.label }),
                        /* @__PURE__ */ jsx3(ArrowUpRight, { className: "h-4 w-4 text-[var(--color-aether-iris-bright)]", "aria-hidden": "true" })
                      ]
                    },
                    item.id
                  );
                }),
                /* @__PURE__ */ jsx3("div", { className: "pt-4 mt-2 border-t border-[var(--color-border)]", children: /* @__PURE__ */ jsxs(
                  Button,
                  {
                    href: "/contact",
                    variant: "primary",
                    className: "w-full",
                    onClick: handleMobileNavClick,
                    children: [
                      "Start a project",
                      /* @__PURE__ */ jsx3(ArrowUpRight, { className: "h-4 w-4", "aria-hidden": "true" })
                    ]
                  }
                ) })
              ]
            }
          )
        }
      ) })
    ] })
  ] });
};

// src/components/site/Footer.tsx
import { ArrowUpRight as ArrowUpRight2 } from "lucide-react";
init_FlightlineMark();
import { jsx as jsx5, jsxs as jsxs3 } from "react/jsx-runtime";
var Footer = () => {
  const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
  const { routeKey } = useRouter();
  return /* @__PURE__ */ jsxs3("footer", { className: "relative border-t border-[var(--color-border)] bg-[var(--color-bg)] pt-16 pb-12 md:pt-24 md:pb-16 overflow-hidden", children: [
    /* @__PURE__ */ jsx5(
      "div",
      {
        "aria-hidden": "true",
        className: "pointer-events-none absolute right-6 bottom-10 hidden lg:block w-64 opacity-[0.18]",
        children: /* @__PURE__ */ jsx5(FlightlineMark, { variant: "counterweight" })
      }
    ),
    /* @__PURE__ */ jsxs3("div", { className: "site-container relative z-10", children: [
      /* @__PURE__ */ jsxs3("div", { className: "grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8 pb-14 border-b border-[var(--color-divider)]", children: [
        /* @__PURE__ */ jsxs3("div", { className: "md:col-span-6 space-y-4", children: [
          /* @__PURE__ */ jsx5(
            RouteLink,
            {
              href: "/",
              "aria-label": `${SITE_META.brandName} home`,
              className: "inline-block",
              children: /* @__PURE__ */ jsx5(
                "img",
                {
                  src: "/assets/aistudio/logo_c23009d2.png",
                  alt: SITE_META.brandName,
                  width: 168,
                  height: 95,
                  className: "h-11 w-auto object-contain select-none -ml-1.5"
                }
              )
            }
          ),
          /* @__PURE__ */ jsxs3("p", { className: "text-sm text-[var(--color-muted)] max-w-md leading-relaxed", children: [
            SITE_META.tagline,
            ". Custom web and mobile software, connected IoT hardware systems, and practical workflow automation built from ",
            SITE_META.location,
            "."
          ] }),
          /* @__PURE__ */ jsx5("div", { className: "pt-1", children: /* @__PURE__ */ jsxs3(
            RouteLink,
            {
              href: "/contact",
              className: "inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-aether-iris-bright)] hover:text-[var(--color-text)] transition-colors duration-150",
              children: [
                /* @__PURE__ */ jsx5("span", { children: "Start a project conversation" }),
                /* @__PURE__ */ jsx5(ArrowUpRight2, { className: "h-3.5 w-3.5", "aria-hidden": "true" })
              ]
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxs3("div", { className: "md:col-span-3 space-y-3", children: [
          /* @__PURE__ */ jsx5("h2", { className: "font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-text)]", children: "Navigation" }),
          /* @__PURE__ */ jsxs3("ul", { className: "space-y-2.5 text-sm", children: [
            NAV_ITEMS.map((item) => {
              const isActive = routeKey === item.href;
              return /* @__PURE__ */ jsx5("li", { children: /* @__PURE__ */ jsx5(
                RouteLink,
                {
                  href: item.href,
                  "aria-current": isActive ? "page" : void 0,
                  className: `transition-colors duration-150 ${isActive ? "text-[var(--color-aether-iris-bright)] font-medium" : "text-[var(--color-muted)] hover:text-[var(--color-text)]"}`,
                  children: item.label
                }
              ) }, item.id);
            }),
            /* @__PURE__ */ jsx5("li", { children: /* @__PURE__ */ jsx5(
              RouteLink,
              {
                href: "/about#process",
                className: "text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors duration-150",
                children: "Delivery Process"
              }
            ) }),
            /* @__PURE__ */ jsx5("li", { children: /* @__PURE__ */ jsx5(
              RouteLink,
              {
                href: "/privacy",
                "aria-current": routeKey === "/privacy" ? "page" : void 0,
                className: `transition-colors duration-150 ${routeKey === "/privacy" ? "text-[var(--color-aether-iris-bright)] font-medium" : "text-[var(--color-muted)] hover:text-[var(--color-text)]"}`,
                children: "Privacy & Data Handling"
              }
            ) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs3("div", { className: "md:col-span-3 space-y-3", children: [
          /* @__PURE__ */ jsx5("h2", { className: "font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-text)]", children: "Direct Contact" }),
          /* @__PURE__ */ jsxs3("ul", { className: "space-y-2.5 text-sm text-[var(--color-muted)]", children: [
            /* @__PURE__ */ jsx5("li", { children: /* @__PURE__ */ jsx5(
              "a",
              {
                href: `mailto:${SITE_META.email}`,
                className: "text-[var(--color-text)] underline decoration-[var(--color-aether-iris)] underline-offset-4 hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150",
                children: SITE_META.email
              }
            ) }),
            /* @__PURE__ */ jsx5("li", { children: SITE_META.location }),
            /* @__PURE__ */ jsx5("li", { children: /* @__PURE__ */ jsx5(
              "a",
              {
                href: "https://skyars.com",
                target: "_blank",
                rel: "noopener noreferrer",
                className: "hover:text-[var(--color-text)] transition-colors duration-150",
                children: "skyars.com"
              }
            ) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs3("div", { className: "pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--color-muted)]", children: [
        /* @__PURE__ */ jsxs3("div", { className: "flex flex-wrap items-center gap-x-4 gap-y-2", children: [
          /* @__PURE__ */ jsxs3("p", { children: [
            "\xA9 ",
            currentYear,
            " ",
            SITE_META.brandName,
            ". All rights reserved."
          ] }),
          /* @__PURE__ */ jsx5("span", { "aria-hidden": "true", className: "text-[var(--color-border)]", children: "\xB7" }),
          /* @__PURE__ */ jsx5(
            RouteLink,
            {
              href: "/privacy",
              className: "hover:text-[var(--color-text)] underline decoration-[var(--color-iris-border)] underline-offset-4 transition-colors duration-150",
              children: "Privacy & Data Handling"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs3("div", { className: "inline-flex items-center gap-2.5", children: [
          /* @__PURE__ */ jsx5(FlightlineMark, { variant: "slash", className: "h-3 w-5 text-[var(--color-aether-iris)]" }),
          /* @__PURE__ */ jsx5("span", { className: "font-display tracking-wide text-[var(--color-text)]/85", children: SITE_META.tagline })
        ] })
      ] })
    ] })
  ] });
};

// src/components/site/NotFoundPage.tsx
import { ArrowLeft, ArrowUpRight as ArrowUpRight3 } from "lucide-react";
init_FlightlineMark();
import { jsx as jsx6, jsxs as jsxs4 } from "react/jsx-runtime";
var RECOVERY_DESTINATIONS = [
  {
    title: "Capabilities & Services",
    href: "/services",
    summary: "Web & mobile software, connected IoT hardware, applied AI workflows, and technical scoping."
  },
  {
    title: "About & Delivery Process",
    href: "/about",
    summary: "How our Bhavnagar engineering team scopes, builds, tests, and hands over systems."
  },
  {
    title: "Careers & Internships",
    href: "/careers",
    summary: "Early-career engineering roles and practical hardware/software internships in Bhavnagar."
  },
  {
    title: "Start a Project",
    href: "/contact",
    summary: `Share your project goals or reach our team directly at ${SITE_META.email}.`
  }
];
var NotFoundPage = () => {
  const { pathname } = useRouter();
  return /* @__PURE__ */ jsx6(
    "section",
    {
      "aria-labelledby": "not-found-heading",
      className: "site-section bg-[var(--color-bg)]",
      children: /* @__PURE__ */ jsx6("div", { className: "site-container", children: /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start", children: [
        /* @__PURE__ */ jsxs4("div", { className: "lg:col-span-7 space-y-5", children: [
          /* @__PURE__ */ jsxs4("div", { className: "inline-flex items-center gap-2.5", children: [
            /* @__PURE__ */ jsx6(
              FlightlineMark,
              {
                variant: "slash",
                className: "h-3.5 w-6 text-[var(--color-aether-iris)]"
              }
            ),
            /* @__PURE__ */ jsx6("p", { className: "type-label", children: "404 \xB7 Route Not Found" })
          ] }),
          /* @__PURE__ */ jsxs4("h1", { id: "not-found-heading", className: "type-h1 text-[var(--color-text)]", children: [
            "This route does not exist on",
            " ",
            /* @__PURE__ */ jsx6("span", { className: "text-[var(--color-aether-iris-bright)]", children: SITE_META.domain }),
            "."
          ] }),
          /* @__PURE__ */ jsxs4("p", { className: "type-body-lg", children: [
            "The path ",
            /* @__PURE__ */ jsx6("code", { className: "font-mono text-sm text-[var(--color-aether-iris-bright)]", children: pathname }),
            " ",
            "could not be matched to an active page. Use the links below to return to the home page or navigate directly to the section you were looking for."
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "pt-2 flex flex-wrap items-center gap-4", children: [
            /* @__PURE__ */ jsxs4(Button, { href: "/", variant: "primary", children: [
              /* @__PURE__ */ jsx6(ArrowLeft, { className: "h-4 w-4", "aria-hidden": "true" }),
              "Return to Home"
            ] }),
            /* @__PURE__ */ jsx6(Button, { href: "/contact", variant: "secondary", children: "Contact Skyars" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs4("div", { className: "lg:col-span-5 border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-field)] p-6 sm:p-7 space-y-4", children: [
          /* @__PURE__ */ jsx6("h2", { className: "font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-aether-iris-bright)]", children: "Direct Destinations" }),
          /* @__PURE__ */ jsx6("ul", { className: "divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]", children: RECOVERY_DESTINATIONS.map((item) => /* @__PURE__ */ jsx6("li", { className: "py-4 first:pt-4 last:pb-0", children: /* @__PURE__ */ jsxs4(
            RouteLink,
            {
              href: item.href,
              className: "group block space-y-1 focus:outline-none",
              children: [
                /* @__PURE__ */ jsxs4("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsx6("span", { className: "font-display text-sm font-semibold text-[var(--color-text)] group-hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150", children: item.title }),
                  /* @__PURE__ */ jsx6(
                    ArrowUpRight3,
                    {
                      className: "h-4 w-4 text-[var(--color-aether-iris)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0",
                      "aria-hidden": "true"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx6("p", { className: "text-xs text-[var(--color-muted)] leading-relaxed", children: item.summary })
              ]
            }
          ) }, item.href)) })
        ] })
      ] }) })
    }
  );
};

// src/pages/SitePages.tsx
import { ArrowRight as ArrowRight2, ArrowUpRight as ArrowUpRight6 } from "lucide-react";
import { motion as motion10, useReducedMotion as useReducedMotion11 } from "motion/react";

// src/sections/Hero.tsx
import { useRef as useRef3 } from "react";
import { ArrowRight } from "lucide-react";
import { motion as motion3, useReducedMotion as useReducedMotion4 } from "motion/react";
init_FlightlineMark();

// src/components/visual/FlightlineHeroStage.tsx
init_FlightlineMark();
init_variants();
import { Suspense, lazy, useCallback as useCallback2, useEffect as useEffect4, useState as useState3 } from "react";
import { useReducedMotion as useReducedMotion3 } from "motion/react";
import { jsx as jsx8, jsxs as jsxs5 } from "react/jsx-runtime";
var LazyFlightlineScene = lazy(() => Promise.resolve().then(() => (init_FlightlineScene(), FlightlineScene_exports)));
function canAttemptWebGLScene() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  if (window.innerWidth < 640) {
    return false;
  }
  return "WebGLRenderingContext" in window || "WebGL2RenderingContext" in window;
}
var FlightlineHeroStage = ({
  tiltTargetRef,
  wakeSceneRef
}) => {
  const prefersReducedMotion = useReducedMotion3();
  const [enable3D, setEnable3D] = useState3(false);
  const [sceneReady, setSceneReady] = useState3(false);
  const [fallbackTriggered, setFallbackTriggered] = useState3(false);
  const [isCompactMobile, setIsCompactMobile] = useState3(false);
  useEffect4(() => {
    const evaluateStageMode = () => {
      const compact = window.innerWidth < 640;
      setIsCompactMobile(compact);
      if (prefersReducedMotion || fallbackTriggered || compact) {
        setEnable3D(false);
        setSceneReady(false);
        return;
      }
      if (canAttemptWebGLScene()) {
        setEnable3D(true);
      } else {
        setEnable3D(false);
        setSceneReady(false);
      }
    };
    evaluateStageMode();
    window.addEventListener("resize", evaluateStageMode);
    return () => window.removeEventListener("resize", evaluateStageMode);
  }, [prefersReducedMotion, fallbackTriggered]);
  const handleSceneReady = useCallback2(() => {
    setSceneReady(true);
  }, []);
  const handleSceneFallback = useCallback2(() => {
    setFallbackTriggered(true);
    setSceneReady(false);
    setEnable3D(false);
  }, []);
  const handleStagePointerMove = (event) => {
    if (prefersReducedMotion || event.pointerType !== "mouse" || isCompactMobile) {
      if (tiltTargetRef.current.x !== 0 || tiltTargetRef.current.y !== 0) {
        tiltTargetRef.current.x = 0;
        tiltTargetRef.current.y = 0;
        wakeSceneRef.current?.();
      }
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const normX = (event.clientX - rect.left) / rect.width - 0.5;
    const normY = (event.clientY - rect.top) / rect.height - 0.5;
    tiltTargetRef.current.x = computeClampedTiltRadians(normY, MAX_ALLOWED_TILT_DEG);
    tiltTargetRef.current.y = computeClampedTiltRadians(normX, MAX_ALLOWED_TILT_DEG);
    wakeSceneRef.current?.();
  };
  const handleStagePointerReset = () => {
    if (tiltTargetRef.current.x !== 0 || tiltTargetRef.current.y !== 0) {
      tiltTargetRef.current.x = 0;
      tiltTargetRef.current.y = 0;
      wakeSceneRef.current?.();
    }
  };
  const show3DOverlay = enable3D && !prefersReducedMotion && !fallbackTriggered;
  const is3DActive = show3DOverlay && sceneReady;
  return /* @__PURE__ */ jsxs5("div", { className: "w-full select-none", children: [
    /* @__PURE__ */ jsxs5(
      "div",
      {
        "data-testid": "flightline-hero-stage",
        "data-scene-mode": is3DActive ? "webgl-3d" : "svg-fallback",
        "data-stage-mode": prefersReducedMotion || fallbackTriggered ? "static-svg" : is3DActive ? "webgl-3d" : "svg-stage",
        "data-compact-stage": isCompactMobile ? "true" : "false",
        "data-bounds-valid": "pending",
        onPointerMove: handleStagePointerMove,
        onPointerLeave: handleStagePointerReset,
        onPointerCancel: handleStagePointerReset,
        className: "relative mx-auto w-full aspect-[276/424] max-w-[216px] min-[640px]:aspect-[520/468] min-[640px]:max-w-[500px] lg:max-w-[520px]",
        children: [
          show3DOverlay && /* @__PURE__ */ jsx8(
            "div",
            {
              "aria-hidden": "true",
              className: `absolute inset-0 z-10 pointer-events-none transition-opacity duration-300 ${sceneReady ? "opacity-100" : "opacity-0"}`,
              children: /* @__PURE__ */ jsx8(Suspense, { fallback: null, children: /* @__PURE__ */ jsx8(
                LazyFlightlineScene,
                {
                  tiltTargetRef,
                  wakeSceneRef,
                  onReady: handleSceneReady,
                  onFallback: handleSceneFallback
                }
              ) })
            }
          ),
          /* @__PURE__ */ jsx8(
            FlightlineMark,
            {
              variant: "hero",
              showCallouts: !isCompactMobile,
              compactStage: isCompactMobile,
              annotationOnly: is3DActive,
              className: "relative z-20 w-full h-full pointer-events-none"
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx8(
      "ul",
      {
        "aria-hidden": "true",
        "data-testid": "flightline-mobile-callouts",
        className: "mt-3 grid grid-cols-1 gap-2 border-t border-[var(--color-divider)] pt-3 min-[640px]:hidden",
        children: FLIGHTLINE_STAGE_CALLOUTS.map((node, index) => /* @__PURE__ */ jsxs5(
          "li",
          {
            className: "flex items-baseline justify-between gap-3 text-xs leading-snug",
            children: [
              /* @__PURE__ */ jsxs5("span", { className: "inline-flex items-center gap-2 font-display text-[11px] font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)]", children: [
                /* @__PURE__ */ jsx8(
                  "span",
                  {
                    className: `h-1.5 w-1.5 rounded-full ${index === 1 ? "bg-[var(--color-aether-iris)]" : "border border-[var(--color-aether-iris)] bg-[var(--color-bg)]"}`
                  }
                ),
                node.code
              ] }),
              /* @__PURE__ */ jsx8("span", { className: "min-w-0 text-right font-medium text-[var(--color-text)]", children: node.label })
            ]
          },
          node.code
        ))
      }
    )
  ] });
};

// src/sections/Hero.tsx
init_variants();
import { jsx as jsx9, jsxs as jsxs6 } from "react/jsx-runtime";
var CAPABILITY_SIGNATURE_STRIP = [
  {
    index: "01",
    discipline: "Software & Portals",
    summary: "Customer web applications, internal operations platforms, and APIs."
  },
  {
    index: "02",
    discipline: "Mobile Engineering",
    summary: "Cross-platform iOS and Android apps built for field and customer use."
  },
  {
    index: "03",
    discipline: "Connected Hardware / IoT",
    summary: "ESP32/STM32 firmware, industrial sensors, and device control systems."
  },
  {
    index: "04",
    discipline: "AI & Workflow Automation",
    summary: "Document extraction, webhook orchestration, and internal LLM utilities."
  }
];
var HEADLINE_ACCESSIBLE_TEXT = "Software, connected hardware, and workflow systems built around your business.";
var heroAccentBarVariants = {
  hidden: { scaleY: 0 },
  visible: {
    scaleY: 1,
    transition: { duration: 0.52, delay: 0.18, ease: EASE_OUT_EXPO }
  }
};
var Hero = () => {
  const prefersReducedMotion = useReducedMotion4();
  const tiltTargetRef = useRef3({ x: 0, y: 0 });
  const wakeSceneRef = useRef3(null);
  return /* @__PURE__ */ jsx9(
    "section",
    {
      "aria-labelledby": "hero-heading",
      className: "relative pt-8 pb-12 sm:pt-12 sm:pb-16 md:pt-16 md:pb-20 lg:pt-20 lg:pb-24 bg-[var(--color-bg)] overflow-hidden",
      children: /* @__PURE__ */ jsxs6("div", { className: "site-container", children: [
        /* @__PURE__ */ jsxs6("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 items-center", children: [
          /* @__PURE__ */ jsxs6(
            motion3.div,
            {
              variants: revealGroup,
              initial: prefersReducedMotion ? false : "hidden",
              whileInView: "visible",
              viewport: REPLAY_VIEWPORT_HERO,
              className: "lg:col-span-7 min-w-0 space-y-5 sm:space-y-6",
              children: [
                /* @__PURE__ */ jsxs6(
                  motion3.div,
                  {
                    variants: revealSection,
                    className: "inline-flex items-center gap-3",
                    children: [
                      /* @__PURE__ */ jsx9(FlightlineMark, { variant: "slash", className: "h-3.5 w-6 text-[var(--color-aether-iris)]" }),
                      /* @__PURE__ */ jsxs6("p", { className: "type-label", children: [
                        SITE_META.tagline,
                        " \xB7 ",
                        SITE_META.location
                      ] })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx9(
                  "h1",
                  {
                    id: "hero-heading",
                    "aria-label": HEADLINE_ACCESSIBLE_TEXT,
                    className: "type-h1 text-[var(--color-text)] max-w-[23ch]",
                    children: /* @__PURE__ */ jsxs6("span", { "aria-hidden": "true", className: "block", children: [
                      /* @__PURE__ */ jsx9("span", { className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx9(motion3.span, { variants: revealLine, className: "block", children: "Software, connected hardware," }) }),
                      /* @__PURE__ */ jsx9("span", { className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx9(motion3.span, { variants: revealLine, className: "block", children: "and workflow systems" }) }),
                      /* @__PURE__ */ jsxs6("span", { className: "relative mt-2 block pl-4 sm:pl-5 overflow-hidden py-0.5", children: [
                        /* @__PURE__ */ jsx9(
                          motion3.span,
                          {
                            variants: heroAccentBarVariants,
                            style: { originY: 0 },
                            className: "absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[var(--color-aether-iris)] to-[var(--color-accent)]"
                          }
                        ),
                        /* @__PURE__ */ jsx9(
                          motion3.span,
                          {
                            variants: revealLine,
                            className: "block text-[var(--color-aether-iris-bright)]",
                            children: "built around your business."
                          }
                        )
                      ] })
                    ] })
                  }
                ),
                /* @__PURE__ */ jsx9(motion3.p, { variants: revealSection, className: "type-body-lg", children: SITE_META.heroSubheadline }),
                /* @__PURE__ */ jsxs6(
                  motion3.div,
                  {
                    variants: revealSection,
                    className: "pt-1 sm:pt-2 flex flex-wrap items-center gap-3.5 sm:gap-4",
                    children: [
                      /* @__PURE__ */ jsxs6(
                        Button,
                        {
                          href: "/contact",
                          variant: "primary",
                          className: "px-5 py-3 sm:px-6 sm:py-3.5 text-sm sm:text-base transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99]",
                          children: [
                            "Start a project",
                            /* @__PURE__ */ jsx9(ArrowRight, { className: "h-4 w-4", "aria-hidden": "true" })
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsx9(
                        Button,
                        {
                          href: "/services",
                          variant: "secondary",
                          className: "px-5 py-3 sm:px-6 sm:py-3.5 text-sm sm:text-base transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99]",
                          children: "Explore capabilities"
                        }
                      )
                    ]
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx9(
            motion3.div,
            {
              variants: revealSection,
              initial: prefersReducedMotion ? false : "hidden",
              whileInView: "visible",
              viewport: REPLAY_VIEWPORT_HERO,
              className: "lg:col-span-5 min-w-0",
              children: /* @__PURE__ */ jsxs6(
                "figure",
                {
                  "aria-label": "Skyars Flightline architectural diagram connecting client interfaces (Web & Mobile Products), intelligence workflows (APIs & AI Workflows), and physical edge hardware (Connected IoT Hardware)",
                  className: "relative mx-auto max-w-[440px] sm:max-w-[500px] lg:max-w-none",
                  children: [
                    /* @__PURE__ */ jsx9(
                      FlightlineHeroStage,
                      {
                        tiltTargetRef,
                        wakeSceneRef
                      }
                    ),
                    /* @__PURE__ */ jsxs6("figcaption", { className: "mt-2.5 sm:mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted)] border-t border-[var(--color-divider)] pt-2.5 sm:pt-3", children: [
                      /* @__PURE__ */ jsx9("span", { children: "Architecture: Screen \u2192 API \u2192 Physical Edge" }),
                      /* @__PURE__ */ jsx9("span", { className: "font-display text-[var(--color-aether-iris-bright)]", children: "Bhavnagar Atelier" })
                    ] })
                  ]
                }
              )
            }
          )
        ] }),
        /* @__PURE__ */ jsx9("div", { className: "mt-10 sm:mt-14 md:mt-20 border-t border-[var(--color-border)] pt-6 sm:pt-8", children: /* @__PURE__ */ jsx9(
          motion3.dl,
          {
            variants: serviceListVariants,
            initial: prefersReducedMotion ? false : "hidden",
            whileInView: "visible",
            viewport: REPLAY_VIEWPORT_ITEM,
            className: "grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-6 sm:gap-8",
            children: CAPABILITY_SIGNATURE_STRIP.map((item) => /* @__PURE__ */ jsxs6(
              motion3.div,
              {
                variants: revealSection,
                className: "group relative min-w-0 pl-3.5 sm:pl-4 border-l border-[var(--color-iris-border)] transition-colors duration-150 hover:border-[var(--color-aether-iris)]",
                children: [
                  /* @__PURE__ */ jsxs6("dt", { className: "flex items-center gap-2 font-display text-xs sm:text-sm font-semibold text-[var(--color-text)]", children: [
                    /* @__PURE__ */ jsx9("span", { className: "text-[11px] sm:text-xs text-[var(--color-aether-iris-bright)] tabular-nums shrink-0", children: item.index }),
                    /* @__PURE__ */ jsx9("span", { className: "break-words", children: item.discipline })
                  ] }),
                  /* @__PURE__ */ jsx9("dd", { className: "mt-1 text-xs sm:text-sm text-[var(--color-muted)] leading-relaxed", children: item.summary })
                ]
              },
              item.index
            ))
          }
        ) })
      ] })
    }
  );
};

// src/sections/SignalInterlude.tsx
init_FlightlineMark();
init_variants();
import { useRef as useRef4 } from "react";
import { motion as motion4, useReducedMotion as useReducedMotion5, useScroll, useTransform } from "motion/react";
import { jsx as jsx10, jsxs as jsxs7 } from "react/jsx-runtime";
var SIGNAL_DOMAINS = [
  {
    code: "01",
    domain: "Interfaces",
    headline: "Customer & Operator Software",
    description: "Responsive web portals, operational dashboards, and cross-platform iOS/Android apps designed around real human workflows."
  },
  {
    code: "02",
    domain: "Intelligence & Workflows",
    headline: "APIs, Data & Applied AI",
    description: "Relational data models, automated document extraction, webhook pipelines, and internal LLM utilities that remove manual bottlenecks."
  },
  {
    code: "03",
    domain: "Connected Devices",
    headline: "Embedded Firmware & IoT",
    description: "ESP32/STM32 microcontroller firmware, industrial sensors, and bidirectional MQTT/BLE telemetry tied directly into your software."
  }
];
var CONDUIT_PATH_D = "M 12 48 C 150 48, 240 16, 387 16 C 534 16, 626 48, 773 48 C 910 48, 990 16, 1108 16";
var SignalInterlude = () => {
  const prefersReducedMotion = useReducedMotion5();
  const sectionRef = useRef4(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 85%", "end 25%"]
  });
  const signalProgress = useTransform(scrollYProgress, [0.08, 0.88], [0, 1], {
    clamp: true
  });
  const pulseOffset = useTransform(signalProgress, [0, 1], [0, 0.92]);
  const mobilePulseTop = useTransform(signalProgress, [0, 1], ["0%", "84%"]);
  const nodeProgress = [
    useTransform(signalProgress, [0, 0.14], [0, 1], { clamp: true }),
    useTransform(signalProgress, [0.38, 0.54], [0, 1], { clamp: true }),
    useTransform(signalProgress, [0.78, 1], [0, 1], { clamp: true })
  ];
  const nodeStrokeColors = [
    useTransform(nodeProgress[0], [0, 1], ["#7386D4", "#F5F2FA"]),
    useTransform(nodeProgress[1], [0, 1], ["#7386D4", "#F5F2FA"]),
    useTransform(nodeProgress[2], [0, 1], ["#8B5CF6", "#F5F2FA"])
  ];
  const nodeDotColors = [
    useTransform(nodeProgress[0], [0, 1], ["#0B0812", "#F5F2FA"]),
    useTransform(nodeProgress[1], [0, 1], ["#7386D4", "#F5F2FA"]),
    useTransform(nodeProgress[2], [0, 1], ["#9BA9E8", "#F5F2FA"])
  ];
  const nodeScales = [
    useTransform(nodeProgress[0], [0, 1], [1, 1.3]),
    useTransform(nodeProgress[1], [0, 1], [1, 1.3]),
    useTransform(nodeProgress[2], [0, 1], [1, 1.3])
  ];
  return /* @__PURE__ */ jsx10(
    "section",
    {
      ref: sectionRef,
      "aria-labelledby": "signal-interlude-heading",
      className: "relative border-t border-[var(--color-border)] bg-[var(--color-field)] py-16 sm:py-20 md:py-28 overflow-hidden",
      children: /* @__PURE__ */ jsxs7("div", { className: "site-container", children: [
        /* @__PURE__ */ jsxs7(
          motion4.div,
          {
            variants: revealGroup,
            initial: prefersReducedMotion ? false : "hidden",
            whileInView: "visible",
            viewport: ONCE_VIEWPORT,
            className: "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-12 md:mb-16",
            children: [
              /* @__PURE__ */ jsxs7("div", { className: "lg:col-span-7 space-y-3", children: [
                /* @__PURE__ */ jsxs7(motion4.div, { variants: revealSection, className: "flex items-center gap-2.5", children: [
                  /* @__PURE__ */ jsx10(FlightlineMark, { variant: "slash", className: "h-3.5 w-6 text-[var(--color-accent)]" }),
                  /* @__PURE__ */ jsx10("p", { className: "type-label", children: "From Signal to System" })
                ] }),
                /* @__PURE__ */ jsxs7(
                  "h2",
                  {
                    id: "signal-interlude-heading",
                    "aria-label": "One continuous engineering thread across screen, server, and hardware.",
                    className: "type-h2 text-[var(--color-text)]",
                    children: [
                      /* @__PURE__ */ jsx10("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx10(motion4.span, { variants: revealLine, className: "block", children: "One continuous engineering thread" }) }),
                      /* @__PURE__ */ jsx10("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx10(motion4.span, { variants: revealLine, className: "block text-[var(--color-metal)]", children: "across screen, server, and hardware." }) })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsx10(
                motion4.p,
                {
                  variants: revealSection,
                  className: "lg:col-span-5 text-sm sm:text-base text-[var(--color-muted)] leading-relaxed",
                  children: "Most projects stall in the handoff between frontend teams, backend integrators, and hardware vendors. Skyars architects all three layers under one roof in Bhavnagar."
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsx10("div", { className: "hidden md:block mb-8 overflow-hidden", "aria-hidden": "true", children: /* @__PURE__ */ jsxs7(
          "svg",
          {
            "data-testid": "signal-conduit-svg",
            viewBox: "0 0 1120 68",
            fill: "none",
            className: "w-full h-auto",
            children: [
              /* @__PURE__ */ jsx10("defs", { children: /* @__PURE__ */ jsxs7("linearGradient", { id: "signalConduitGrad", x1: "12", y1: "32", x2: "1108", y2: "32", gradientUnits: "userSpaceOnUse", children: [
                /* @__PURE__ */ jsx10("stop", { offset: "0", stopColor: "#F5F2FA" }),
                /* @__PURE__ */ jsx10("stop", { offset: "0.46", stopColor: "#7386D4" }),
                /* @__PURE__ */ jsx10("stop", { offset: "1", stopColor: "#8B5CF6" })
              ] }) }),
              /* @__PURE__ */ jsx10("line", { x1: "12", y1: "48", x2: "1108", y2: "48", stroke: "#252238", strokeWidth: "1" }),
              /* @__PURE__ */ jsx10(
                motion4.path,
                {
                  d: CONDUIT_PATH_D,
                  stroke: "url(#signalConduitGrad)",
                  strokeWidth: "2",
                  strokeLinecap: "round",
                  variants: pathDraw,
                  initial: prefersReducedMotion ? false : "hidden",
                  whileInView: "visible",
                  viewport: ONCE_VIEWPORT
                }
              ),
              !prefersReducedMotion && /* @__PURE__ */ jsx10(
                motion4.path,
                {
                  d: CONDUIT_PATH_D,
                  stroke: "#F5F2FA",
                  strokeWidth: "3",
                  strokeLinecap: "round",
                  pathLength: 0.08,
                  style: {
                    pathOffset: pulseOffset
                  }
                }
              ),
              /* @__PURE__ */ jsxs7("g", { "data-testid": "signal-node-01", transform: "translate(12, 48)", children: [
                /* @__PURE__ */ jsx10(
                  motion4.circle,
                  {
                    r: "6",
                    fill: "#0B0812",
                    stroke: "#7386D4",
                    strokeWidth: "2",
                    style: { stroke: nodeStrokeColors[0] }
                  }
                ),
                /* @__PURE__ */ jsx10(
                  motion4.circle,
                  {
                    r: "2.5",
                    fill: "#F5F2FA",
                    style: { scale: nodeScales[0] }
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs7("g", { "data-testid": "signal-node-02", transform: "translate(387, 16)", children: [
                /* @__PURE__ */ jsx10("line", { x1: "0", y1: "6", x2: "0", y2: "32", stroke: "#252238", strokeWidth: "1" }),
                /* @__PURE__ */ jsx10(
                  motion4.circle,
                  {
                    r: "6",
                    fill: "#0B0812",
                    stroke: "#7386D4",
                    strokeWidth: "2",
                    style: { stroke: nodeStrokeColors[1] }
                  }
                ),
                /* @__PURE__ */ jsx10(
                  motion4.circle,
                  {
                    r: "2.5",
                    fill: "#7386D4",
                    style: { scale: nodeScales[1] }
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs7("g", { "data-testid": "signal-node-03", transform: "translate(773, 48)", children: [
                /* @__PURE__ */ jsx10(
                  motion4.circle,
                  {
                    r: "6",
                    fill: "#0B0812",
                    stroke: "#8B5CF6",
                    strokeWidth: "2",
                    style: { stroke: nodeStrokeColors[2] }
                  }
                ),
                /* @__PURE__ */ jsx10(
                  motion4.circle,
                  {
                    r: "2.5",
                    fill: "#9BA9E8",
                    style: { scale: nodeScales[2] }
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs7("g", { transform: "translate(1108, 16)", children: [
                /* @__PURE__ */ jsx10("line", { x1: "0", y1: "4", x2: "0", y2: "32", stroke: "#252238", strokeWidth: "1" }),
                /* @__PURE__ */ jsx10("circle", { r: "3.5", fill: "#0B0812", stroke: "#7386D4", strokeWidth: "1.5" })
              ] })
            ]
          }
        ) }),
        /* @__PURE__ */ jsxs7("div", { className: "relative", children: [
          /* @__PURE__ */ jsxs7(
            "div",
            {
              "aria-hidden": "true",
              className: "md:hidden absolute left-[8px] top-2 bottom-2 w-[2px] bg-[#252238] overflow-hidden pointer-events-none",
              children: [
                /* @__PURE__ */ jsx10(
                  motion4.div,
                  {
                    style: prefersReducedMotion ? void 0 : { scaleY: signalProgress, originY: 0 },
                    className: `w-full h-full bg-gradient-to-b from-[#F5F2FA] via-[#7386D4] to-[#8B5CF6] ${prefersReducedMotion ? "scale-y-100" : "origin-top"}`
                  }
                ),
                !prefersReducedMotion && /* @__PURE__ */ jsx10(
                  motion4.div,
                  {
                    style: { top: mobilePulseTop },
                    className: "absolute left-[-3px] w-2 h-6 bg-[var(--color-text)] rounded-full"
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx10(
            motion4.ol,
            {
              variants: serviceListVariants,
              initial: prefersReducedMotion ? false : "hidden",
              whileInView: "visible",
              viewport: ONCE_VIEWPORT,
              className: "grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10",
              children: SIGNAL_DOMAINS.map((item, idx) => /* @__PURE__ */ jsxs7(
                motion4.li,
                {
                  variants: revealSection,
                  className: "group relative pl-8 md:pl-0 motion-safe:transition-colors motion-safe:duration-200",
                  children: [
                    /* @__PURE__ */ jsx10(
                      "span",
                      {
                        "aria-hidden": "true",
                        className: "md:hidden absolute left-[3px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-[#7386D4] bg-[#0B0812]",
                        children: /* @__PURE__ */ jsx10(
                          motion4.span,
                          {
                            style: {
                              backgroundColor: nodeDotColors[idx],
                              scale: nodeScales[idx]
                            },
                            className: "h-1 w-1 rounded-full"
                          }
                        )
                      }
                    ),
                    /* @__PURE__ */ jsxs7("div", { className: "flex items-center justify-between gap-4 pb-3 mb-3 border-b border-[var(--color-border)] group-hover:border-[var(--color-aether-iris)] transition-colors duration-150", children: [
                      /* @__PURE__ */ jsxs7("span", { className: "font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-aether-iris-bright)]", children: [
                        item.code,
                        " / ",
                        item.domain
                      ] }),
                      idx < SIGNAL_DOMAINS.length - 1 && /* @__PURE__ */ jsx10(
                        "span",
                        {
                          "aria-hidden": "true",
                          className: "hidden md:inline-block font-display text-xs text-[var(--color-muted)]",
                          children: "\u2192"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsx10("h3", { className: "type-h3 text-[var(--color-text)] mb-2", children: item.headline }),
                    /* @__PURE__ */ jsx10("p", { className: "text-sm text-[var(--color-muted)] leading-relaxed", children: item.description })
                  ]
                },
                item.code
              ))
            }
          )
        ] })
      ] })
    }
  );
};

// src/sections/Services.tsx
import { ArrowUpRight as ArrowUpRight4 } from "lucide-react";
import { motion as motion5, useReducedMotion as useReducedMotion6 } from "motion/react";
init_FlightlineMark();
init_variants();
import { jsx as jsx11, jsxs as jsxs8 } from "react/jsx-runtime";
var Services = ({ asPageHeader = false }) => {
  const prefersReducedMotion = useReducedMotion6();
  const HeadingTag = asPageHeader ? "h1" : "h2";
  return /* @__PURE__ */ jsx11("section", { id: "services", "aria-labelledby": "services-heading", className: "site-section", children: /* @__PURE__ */ jsxs8("div", { className: "site-container", children: [
    /* @__PURE__ */ jsxs8(
      motion5.div,
      {
        variants: revealGroup,
        initial: prefersReducedMotion ? false : "hidden",
        animate: asPageHeader ? "visible" : void 0,
        whileInView: asPageHeader ? void 0 : "visible",
        viewport: asPageHeader ? void 0 : REPLAY_VIEWPORT,
        className: "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-12 md:mb-20",
        children: [
          /* @__PURE__ */ jsxs8("div", { className: "lg:col-span-7 space-y-3", children: [
            /* @__PURE__ */ jsxs8(motion5.div, { variants: revealSection, className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsx11(FlightlineMark, { variant: "slash", className: "h-3.5 w-6 text-[var(--color-aether-iris)]" }),
              /* @__PURE__ */ jsx11("p", { className: "type-label", children: "Capabilities & Deliverables" })
            ] }),
            /* @__PURE__ */ jsxs8(
              HeadingTag,
              {
                id: "services-heading",
                "aria-label": "Practical engineering across software, hardware, and automation.",
                className: asPageHeader ? "type-h1 text-[var(--color-text)]" : "type-h2",
                children: [
                  /* @__PURE__ */ jsx11("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx11(motion5.span, { variants: revealLine, className: "block", children: "Practical engineering across" }) }),
                  /* @__PURE__ */ jsx11("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx11(
                    motion5.span,
                    {
                      variants: revealLine,
                      className: "block text-[var(--color-aether-iris-bright)]",
                      children: "software, hardware, and automation."
                    }
                  ) })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsx11(motion5.p, { variants: revealSection, className: "lg:col-span-5 type-body", children: "We focus on four core areas where software and physical operations meet. Every project is scoped around concrete deliverables, clear integration boundaries, and full code ownership rather than off-the-shelf templates." })
        ]
      }
    ),
    /* @__PURE__ */ jsx11("ol", { className: "divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]", children: SERVICES.map((service, index) => {
      const indexLabel = String(index + 1).padStart(2, "0");
      const contactHref = `/contact?service=${encodeURIComponent(service.serviceAreaOption)}`;
      const isFirstAboveFold = asPageHeader && index === 0;
      return /* @__PURE__ */ jsxs8(
        motion5.li,
        {
          id: service.id,
          variants: revealSection,
          initial: prefersReducedMotion ? false : "hidden",
          animate: isFirstAboveFold ? "visible" : void 0,
          whileInView: isFirstAboveFold ? void 0 : "visible",
          viewport: isFirstAboveFold ? void 0 : REPLAY_VIEWPORT_ITEM,
          className: "group relative py-9 sm:py-10 md:py-12 transition-colors duration-150 focus-within:bg-[var(--color-field)]/45",
          children: [
            /* @__PURE__ */ jsx11(
              "span",
              {
                "aria-hidden": "true",
                className: "pointer-events-none absolute right-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[var(--color-aether-iris)] to-[var(--color-accent)] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
              }
            ),
            /* @__PURE__ */ jsxs8("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start", children: [
              /* @__PURE__ */ jsxs8("div", { className: "lg:col-span-5 space-y-3", children: [
                /* @__PURE__ */ jsxs8("div", { className: "flex flex-wrap items-center gap-3", children: [
                  /* @__PURE__ */ jsx11("span", { className: "font-display text-xs font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)] tabular-nums", children: indexLabel }),
                  /* @__PURE__ */ jsx11(
                    "span",
                    {
                      "aria-hidden": "true",
                      className: "h-[1.5px] w-6 bg-[var(--color-iris-border)] transition-all duration-200 group-hover:w-12 group-hover:bg-[var(--color-aether-iris)] group-focus-within:w-12 group-focus-within:bg-[var(--color-aether-iris)]"
                    }
                  ),
                  /* @__PURE__ */ jsx11("span", { className: "font-display text-[11px] font-medium tracking-[0.06em] text-[var(--color-muted)]", children: service.architectureLayer })
                ] }),
                /* @__PURE__ */ jsx11("h2", { className: "font-display text-xl sm:text-2xl font-semibold text-[var(--color-text)] tracking-[-0.02em] group-hover:text-[var(--color-aether-iris-bright)] group-focus-within:text-[var(--color-aether-iris-bright)] transition-colors duration-150", children: service.title }),
                /* @__PURE__ */ jsx11("p", { className: "text-sm text-[var(--color-muted)] leading-relaxed pt-1", children: service.benefit }),
                /* @__PURE__ */ jsxs8("div", { className: "pt-2 space-y-3", children: [
                  /* @__PURE__ */ jsxs8("div", { children: [
                    /* @__PURE__ */ jsx11("p", { className: "font-display text-[11px] uppercase tracking-[0.08em] text-[var(--color-aether-iris-bright)] mb-1", children: "Primary Stack & Protocols" }),
                    /* @__PURE__ */ jsx11("p", { className: "text-xs text-[var(--color-muted)] leading-relaxed", children: service.technicalStack.join(" \xB7 ") })
                  ] }),
                  /* @__PURE__ */ jsxs8("div", { children: [
                    /* @__PURE__ */ jsx11("p", { className: "font-display text-[11px] uppercase tracking-[0.08em] text-[var(--color-text)]/80 mb-1", children: "Best Suited For" }),
                    /* @__PURE__ */ jsx11("p", { className: "text-xs text-[var(--color-muted)] leading-relaxed", children: service.suitableFor })
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxs8("div", { className: "lg:col-span-7 space-y-5 sm:space-y-6 lg:pl-6 lg:border-l lg:border-[var(--color-divider)] group-hover:border-[var(--color-iris-border)] group-focus-within:border-[var(--color-iris-border)] transition-transform duration-200 group-hover:translate-x-0.5 group-focus-within:translate-x-0.5", children: [
                /* @__PURE__ */ jsx11("p", { className: "text-sm sm:text-base text-[var(--color-text)]/95 leading-relaxed", children: service.summary }),
                /* @__PURE__ */ jsxs8("div", { children: [
                  /* @__PURE__ */ jsx11("h3", { className: "font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)] mb-3", children: "What we deliver" }),
                  /* @__PURE__ */ jsx11("ul", { className: "grid grid-cols-1 gap-2.5 text-sm text-[var(--color-text)]", children: service.deliverables.map((item) => /* @__PURE__ */ jsxs8("li", { className: "flex items-start gap-3", children: [
                    /* @__PURE__ */ jsx11(
                      FlightlineMark,
                      {
                        variant: "slash",
                        className: "mt-1.5 h-2.5 w-4 text-[var(--color-aether-iris)] transition-transform duration-200 group-hover:translate-x-1 group-focus-within:translate-x-1"
                      }
                    ),
                    /* @__PURE__ */ jsx11("span", { className: "leading-relaxed", children: item })
                  ] }, item)) })
                ] }),
                /* @__PURE__ */ jsxs8("dl", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--color-divider)] text-xs", children: [
                  /* @__PURE__ */ jsxs8("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsx11("dt", { className: "font-display font-semibold uppercase tracking-[0.06em] text-[var(--color-aether-iris-bright)]", children: "Needed to Start" }),
                    /* @__PURE__ */ jsx11("dd", { className: "text-[var(--color-muted)] leading-relaxed", children: service.startingRequirements })
                  ] }),
                  /* @__PURE__ */ jsxs8("div", { className: "space-y-1", children: [
                    /* @__PURE__ */ jsx11("dt", { className: "font-display font-semibold uppercase tracking-[0.06em] text-[var(--color-aether-iris-bright)]", children: "Engineering Safeguards" }),
                    /* @__PURE__ */ jsx11("dd", { className: "text-[var(--color-muted)] leading-relaxed", children: service.operationalSafeguards })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs8("div", { className: "pt-4 border-t border-[var(--color-divider)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--color-muted)]", children: [
                  /* @__PURE__ */ jsxs8("p", { children: [
                    /* @__PURE__ */ jsx11("strong", { className: "font-medium text-[var(--color-text)]", children: "Typical engagement:" }),
                    " ",
                    service.typicalScope
                  ] }),
                  /* @__PURE__ */ jsxs8(
                    RouteLink,
                    {
                      href: contactHref,
                      className: "inline-flex items-center gap-1 font-display font-medium text-[var(--color-aether-iris-bright)] hover:text-[var(--color-text)] focus-visible:text-[var(--color-text)] transition-colors duration-150 whitespace-nowrap shrink-0",
                      children: [
                        /* @__PURE__ */ jsx11("span", { children: "Scope this capability" }),
                        /* @__PURE__ */ jsx11(
                          ArrowUpRight4,
                          {
                            className: "h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                            "aria-hidden": "true"
                          }
                        )
                      ]
                    }
                  )
                ] })
              ] })
            ] })
          ]
        },
        service.id
      );
    }) }),
    /* @__PURE__ */ jsx11(
      "div",
      {
        id: "services-faq",
        "aria-labelledby": "services-faq-heading",
        className: "mt-16 md:mt-24 pt-12 md:pt-16 border-t border-[var(--color-border)]",
        children: /* @__PURE__ */ jsxs8("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start", children: [
          /* @__PURE__ */ jsxs8("div", { className: "lg:col-span-5 space-y-3", children: [
            /* @__PURE__ */ jsxs8("div", { className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsx11(
                FlightlineMark,
                {
                  variant: "slash",
                  className: "h-3.5 w-6 text-[var(--color-aether-iris)]"
                }
              ),
              /* @__PURE__ */ jsx11("p", { className: "type-label", children: "Technical & Engagement FAQ" })
            ] }),
            /* @__PURE__ */ jsx11("h2", { id: "services-faq-heading", className: "type-h2", children: "Common questions before starting a build." }),
            /* @__PURE__ */ jsx11("p", { className: "type-body", children: "Clear answers on technical discovery, source code ownership, hardware-to-cloud boundaries, and AI workflow reliability." })
          ] }),
          /* @__PURE__ */ jsx11("dl", { className: "lg:col-span-7 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]", children: ENGINEERING_FAQS.map((faq, idx) => /* @__PURE__ */ jsxs8("div", { className: "py-6 space-y-2", children: [
            /* @__PURE__ */ jsxs8("dt", { className: "font-display text-base sm:text-lg font-semibold text-[var(--color-text)] flex items-baseline gap-3", children: [
              /* @__PURE__ */ jsxs8("span", { className: "text-xs font-semibold text-[var(--color-aether-iris-bright)] tabular-nums shrink-0", children: [
                "0",
                idx + 1
              ] }),
              /* @__PURE__ */ jsx11("span", { children: faq.question })
            ] }),
            /* @__PURE__ */ jsx11("dd", { className: "pl-7 text-sm text-[var(--color-muted)] leading-relaxed", children: faq.answer })
          ] }, faq.id)) })
        ] })
      }
    )
  ] }) });
};

// src/sections/About.tsx
import { motion as motion6, useReducedMotion as useReducedMotion7 } from "motion/react";
init_FlightlineMark();
init_variants();
import { jsx as jsx12, jsxs as jsxs9 } from "react/jsx-runtime";
var About = ({ asPageHeader = false }) => {
  const prefersReducedMotion = useReducedMotion7();
  const HeadingTag = asPageHeader ? "h1" : "h2";
  return /* @__PURE__ */ jsx12(
    "section",
    {
      id: "about",
      "aria-labelledby": "about-heading",
      className: "site-section bg-[var(--color-field)]",
      children: /* @__PURE__ */ jsxs9("div", { className: "site-container space-y-16 md:space-y-20", children: [
        /* @__PURE__ */ jsxs9("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start", children: [
          /* @__PURE__ */ jsxs9(
            motion6.div,
            {
              variants: revealGroup,
              initial: prefersReducedMotion ? false : "hidden",
              animate: asPageHeader ? "visible" : void 0,
              whileInView: asPageHeader ? void 0 : "visible",
              viewport: asPageHeader ? void 0 : REPLAY_VIEWPORT,
              className: "lg:col-span-7 space-y-5",
              children: [
                /* @__PURE__ */ jsxs9(motion6.div, { variants: revealSection, className: "flex items-center gap-2.5", children: [
                  /* @__PURE__ */ jsx12(FlightlineMark, { variant: "slash", className: "h-3.5 w-6 text-[var(--color-aether-iris)]" }),
                  /* @__PURE__ */ jsxs9("p", { className: "type-label", children: [
                    "About ",
                    SITE_META.brandName
                  ] })
                ] }),
                /* @__PURE__ */ jsxs9(
                  HeadingTag,
                  {
                    id: "about-heading",
                    "aria-label": "Rooted in Bhavnagar. Building dependable software and hardware systems.",
                    className: asPageHeader ? "type-h1 text-[var(--color-text)]" : "type-h2",
                    children: [
                      /* @__PURE__ */ jsx12("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx12(motion6.span, { variants: revealLine, className: "block", children: "Rooted in Bhavnagar." }) }),
                      /* @__PURE__ */ jsx12("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx12(
                        motion6.span,
                        {
                          variants: revealLine,
                          className: "block text-[var(--color-aether-iris-bright)]",
                          children: "Building dependable software and hardware systems."
                        }
                      ) })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs9(motion6.p, { variants: revealSection, className: "type-body-lg", children: [
                  "Skyars is a technology agency and product engineering studio based in",
                  " ",
                  SITE_META.location,
                  ". We work with founders, growing businesses, and industrial operators who need custom software or connected hardware built carefully and documented properly."
                ] }),
                /* @__PURE__ */ jsx12(motion6.p, { variants: revealSection, className: "type-body", children: "Rather than separating strategy from implementation, our engineers work directly with you from the first technical scoping session through deployment\u2014ensuring that what gets designed is practical to build, operate, and maintain over the long term." })
              ]
            }
          ),
          /* @__PURE__ */ jsxs9(
            motion6.div,
            {
              variants: revealSection,
              initial: prefersReducedMotion ? false : "hidden",
              animate: asPageHeader ? "visible" : void 0,
              whileInView: asPageHeader ? void 0 : "visible",
              viewport: asPageHeader ? void 0 : REPLAY_VIEWPORT,
              className: "relative lg:col-span-5 border-t-2 border-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-bg)]/55 p-6 sm:p-7 overflow-hidden space-y-6",
              children: [
                /* @__PURE__ */ jsx12(
                  "div",
                  {
                    "aria-hidden": "true",
                    className: "pointer-events-none absolute -right-10 -bottom-8 w-52 opacity-[0.14]",
                    children: /* @__PURE__ */ jsx12(FlightlineMark, { variant: "counterweight" })
                  }
                ),
                /* @__PURE__ */ jsxs9("div", { className: "relative z-10 flex items-center justify-between", children: [
                  /* @__PURE__ */ jsx12("h2", { className: "font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-text)]", children: "Studio Profile" }),
                  /* @__PURE__ */ jsx12("span", { className: "font-display text-xs text-[var(--color-aether-iris-bright)]", children: SITE_META.domain })
                ] }),
                /* @__PURE__ */ jsxs9("dl", { className: "relative z-10 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)] text-sm", children: [
                  /* @__PURE__ */ jsxs9("div", { className: "py-4", children: [
                    /* @__PURE__ */ jsx12("dt", { className: "font-display text-xs uppercase tracking-[0.06em] text-[var(--color-muted)]", children: "Base of Operations" }),
                    /* @__PURE__ */ jsx12("dd", { className: "mt-1 font-medium text-[var(--color-text)]", children: SITE_META.location })
                  ] }),
                  /* @__PURE__ */ jsxs9("div", { className: "py-4", children: [
                    /* @__PURE__ */ jsx12("dt", { className: "font-display text-xs uppercase tracking-[0.06em] text-[var(--color-muted)]", children: "Core Disciplines" }),
                    /* @__PURE__ */ jsx12("dd", { className: "mt-1 font-medium text-[var(--color-text)] leading-relaxed", children: "Web & Mobile Software, Embedded IoT Hardware, Applied AI & Automation" })
                  ] }),
                  /* @__PURE__ */ jsxs9("div", { className: "py-4", children: [
                    /* @__PURE__ */ jsx12("dt", { className: "font-display text-xs uppercase tracking-[0.06em] text-[var(--color-muted)]", children: "Code & Handover Policy" }),
                    /* @__PURE__ */ jsx12("dd", { className: "mt-1 text-[var(--color-muted)] leading-relaxed", children: "Full repository access, clear environment setup docs, and clean handover at project completion." })
                  ] }),
                  /* @__PURE__ */ jsxs9("div", { className: "py-4", children: [
                    /* @__PURE__ */ jsx12("dt", { className: "font-display text-xs uppercase tracking-[0.06em] text-[var(--color-muted)]", children: "Direct Email" }),
                    /* @__PURE__ */ jsx12("dd", { className: "mt-1", children: /* @__PURE__ */ jsx12(
                      "a",
                      {
                        href: `mailto:${SITE_META.email}`,
                        className: "font-medium text-[var(--color-text)] underline decoration-[var(--color-aether-iris)] underline-offset-4 hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150",
                        children: SITE_META.email
                      }
                    ) })
                  ] })
                ] })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs9("div", { className: "border-t border-[var(--color-border)] pt-12 md:pt-16", children: [
          /* @__PURE__ */ jsxs9("div", { className: "flex flex-wrap items-center justify-between gap-4 mb-8 md:mb-10", children: [
            /* @__PURE__ */ jsxs9("div", { className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsx12(FlightlineMark, { variant: "slash", className: "h-3.5 w-6 text-[var(--color-aether-iris)]" }),
              /* @__PURE__ */ jsx12("h2", { className: "type-label", children: "Engineering Principles" })
            ] }),
            /* @__PURE__ */ jsx12("p", { className: "text-xs text-[var(--color-muted)]", children: "Standards applied across every Skyars software and hardware engagement" })
          ] }),
          /* @__PURE__ */ jsx12(
            motion6.dl,
            {
              variants: serviceListVariants,
              initial: prefersReducedMotion ? false : "hidden",
              whileInView: "visible",
              viewport: REPLAY_VIEWPORT_ITEM,
              className: "grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10",
              children: ENGINEERING_PRINCIPLES.map((item) => /* @__PURE__ */ jsxs9(
                motion6.div,
                {
                  variants: revealSection,
                  className: "group border-l border-[var(--color-iris-border)] hover:border-[var(--color-aether-iris)] pl-5 space-y-2.5 transition-colors duration-150",
                  children: [
                    /* @__PURE__ */ jsxs9("dt", { className: "space-y-1.5", children: [
                      /* @__PURE__ */ jsx12("span", { className: "font-display text-xs font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)] tabular-nums block", children: item.code }),
                      /* @__PURE__ */ jsx12("span", { className: "type-h3 text-[var(--color-text)] group-hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150 block", children: item.title })
                    ] }),
                    /* @__PURE__ */ jsx12("dd", { className: "text-sm text-[var(--color-muted)] leading-relaxed", children: item.description })
                  ]
                },
                item.code
              ))
            }
          )
        ] })
      ] })
    }
  );
};

// src/sections/Process.tsx
import { motion as motion7, useReducedMotion as useReducedMotion8 } from "motion/react";
init_FlightlineMark();
init_variants();
import { jsx as jsx13, jsxs as jsxs10 } from "react/jsx-runtime";
var Process = () => {
  const prefersReducedMotion = useReducedMotion8();
  return /* @__PURE__ */ jsx13(
    "section",
    {
      id: "process",
      "aria-labelledby": "process-heading",
      className: "site-section bg-[var(--color-bg)]",
      children: /* @__PURE__ */ jsxs10("div", { className: "site-container", children: [
        /* @__PURE__ */ jsxs10(
          motion7.div,
          {
            variants: revealGroup,
            initial: prefersReducedMotion ? false : "hidden",
            whileInView: "visible",
            viewport: REPLAY_VIEWPORT,
            className: "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-12 md:mb-16",
            children: [
              /* @__PURE__ */ jsxs10("div", { className: "lg:col-span-7 space-y-3", children: [
                /* @__PURE__ */ jsxs10(motion7.div, { variants: revealSection, className: "flex items-center gap-2.5", children: [
                  /* @__PURE__ */ jsx13(FlightlineMark, { variant: "slash", className: "h-3.5 w-6 text-[var(--color-aether-iris)]" }),
                  /* @__PURE__ */ jsx13("p", { className: "type-label", children: "How We Work" })
                ] }),
                /* @__PURE__ */ jsxs10(
                  "h2",
                  {
                    id: "process-heading",
                    "aria-label": "Structured delivery from initial scope to production handover.",
                    className: "type-h2",
                    children: [
                      /* @__PURE__ */ jsx13("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx13(motion7.span, { variants: revealLine, className: "block", children: "Structured delivery from initial" }) }),
                      /* @__PURE__ */ jsx13("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx13(
                        motion7.span,
                        {
                          variants: revealLine,
                          className: "block text-[var(--color-aether-iris-bright)]",
                          children: "scope to production handover."
                        }
                      ) })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsx13(motion7.p, { variants: revealSection, className: "lg:col-span-5 type-body", children: "Good software comes from clear requirements, small milestones, and direct communication with the engineers writing the code." })
            ]
          }
        ),
        /* @__PURE__ */ jsx13(
          "div",
          {
            className: "relative h-[1px] w-full bg-[var(--color-border)] mb-10 overflow-hidden",
            "aria-hidden": "true",
            children: /* @__PURE__ */ jsx13(
              motion7.div,
              {
                initial: prefersReducedMotion ? false : { scaleX: 0 },
                whileInView: { scaleX: 1 },
                viewport: REPLAY_VIEWPORT,
                transition: { duration: 0.85, ease: EASE_OUT_EXPO },
                style: { originX: 0 },
                className: "h-full w-full bg-gradient-to-r from-[var(--color-aether-iris)] via-[var(--color-accent)] to-[var(--color-aether-iris-bright)]"
              }
            )
          }
        ),
        /* @__PURE__ */ jsx13(
          motion7.ol,
          {
            variants: serviceListVariants,
            initial: prefersReducedMotion ? false : "hidden",
            whileInView: "visible",
            viewport: REPLAY_VIEWPORT,
            className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10",
            children: PROCESS_STEPS.map((step) => /* @__PURE__ */ jsxs10(
              motion7.li,
              {
                variants: revealSection,
                className: "group relative flex flex-col justify-between border-t border-[var(--color-divider)] pt-5 md:border-t-0 md:border-l md:border-[var(--color-iris-border)] hover:border-[var(--color-aether-iris)] md:pl-6 md:pt-0 first:border-t-0 first:pt-0 transition-colors duration-150",
                children: [
                  /* @__PURE__ */ jsxs10("div", { className: "space-y-3", children: [
                    /* @__PURE__ */ jsxs10("div", { className: "flex items-center justify-between", children: [
                      /* @__PURE__ */ jsx13("span", { className: "font-display text-2xl font-semibold text-[var(--color-aether-iris-bright)] tabular-nums tracking-tight block", children: step.stepNumber }),
                      /* @__PURE__ */ jsx13(
                        "span",
                        {
                          "aria-hidden": "true",
                          className: "h-[1.5px] w-4 bg-[var(--color-iris-border)] transition-all duration-150 group-hover:w-7 group-hover:bg-[var(--color-aether-iris)]"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsx13("h3", { className: "type-h3 text-[var(--color-text)] group-hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150", children: step.title }),
                    /* @__PURE__ */ jsx13("p", { className: "text-sm text-[var(--color-muted)] leading-relaxed", children: step.summary })
                  ] }),
                  /* @__PURE__ */ jsxs10("p", { className: "mt-6 pt-4 border-t border-[var(--color-divider)] group-hover:border-[var(--color-iris-border)] transition-colors duration-150 text-xs text-[var(--color-text)]/90 leading-relaxed", children: [
                    /* @__PURE__ */ jsx13("span", { className: "font-display uppercase tracking-[0.06em] text-[var(--color-aether-iris-bright)] block mb-1", children: "Deliverable" }),
                    step.outcome
                  ] })
                ]
              },
              step.stepNumber
            ))
          }
        )
      ] })
    }
  );
};

// src/sections/Careers.tsx
import { useEffect as useEffect5, useMemo as useMemo2, useRef as useRef5, useState as useState4 } from "react";
import { ArrowUpRight as ArrowUpRight5, ExternalLink } from "lucide-react";
import { motion as motion8, useReducedMotion as useReducedMotion9 } from "motion/react";

// src/utils/inquiryValidation.ts
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function isValidHttpUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
function validateProjectInquiry(input) {
  const fieldErrors = {};
  const orderedFields = [
    "name",
    "email",
    "organization",
    "serviceArea",
    "budgetRange",
    "timeline",
    "projectSummary"
  ];
  const name = (input.name ?? "").trim();
  const email = (input.email ?? "").trim();
  const organization = (input.organization ?? "").trim();
  const serviceArea = (input.serviceArea ?? "").trim();
  const projectSummary = (input.projectSummary ?? "").trim();
  if (name.length < 2) {
    fieldErrors.name = "Please enter your name (at least 2 characters).";
  } else if (name.length > 120) {
    fieldErrors.name = "Name must be 120 characters or fewer.";
  }
  if (!email) {
    fieldErrors.email = "Please enter a valid email address so we can reply.";
  } else if (!EMAIL_PATTERN.test(email) || email.length > 160) {
    fieldErrors.email = "Please enter a valid email address (for example, name@company.com).";
  }
  if (organization.length > 140) {
    fieldErrors.organization = "Organization name must be 140 characters or fewer.";
  }
  if (!serviceArea) {
    fieldErrors.serviceArea = "Please select the primary area you would like to discuss.";
  }
  if (projectSummary.length < 20) {
    fieldErrors.projectSummary = "Please share a short project summary (at least 20 characters) describing your goals.";
  } else if (projectSummary.length > 3e3) {
    fieldErrors.projectSummary = "Project summary must be 3,000 characters or fewer.";
  }
  const firstInvalidField = orderedFields.find((field) => Boolean(fieldErrors[field])) ?? null;
  return {
    valid: firstInvalidField === null,
    fieldErrors,
    firstInvalidField
  };
}
function validateCareerApplication(input) {
  const fieldErrors = {};
  const orderedFields = [
    "fullName",
    "email",
    "roleTitle",
    "portfolioUrl",
    "experienceNote"
  ];
  const fullName = (input.fullName ?? "").trim();
  const email = (input.email ?? "").trim();
  const roleTitle = (input.roleTitle ?? "").trim();
  const portfolioUrl = (input.portfolioUrl ?? "").trim();
  const experienceNote = (input.experienceNote ?? "").trim();
  if (fullName.length < 2) {
    fieldErrors.fullName = "Please enter your full name (at least 2 characters).";
  } else if (fullName.length > 120) {
    fieldErrors.fullName = "Full name must be 120 characters or fewer.";
  }
  if (!email || !EMAIL_PATTERN.test(email) || email.length > 160) {
    fieldErrors.email = "Please enter a valid email address.";
  }
  if (!roleTitle) {
    fieldErrors.roleTitle = "Please select a role or internship track.";
  }
  if (!portfolioUrl) {
    fieldErrors.portfolioUrl = "Please provide a GitHub, portfolio, or LinkedIn URL starting with https://.";
  } else if (!isValidHttpUrl(portfolioUrl) || portfolioUrl.length > 300) {
    fieldErrors.portfolioUrl = "Please enter a complete URL starting with https:// or http://.";
  }
  if (experienceNote.length < 20) {
    fieldErrors.experienceNote = "Please briefly describe a project you have built or worked on (at least 20 characters).";
  } else if (experienceNote.length > 2500) {
    fieldErrors.experienceNote = "Note must be 2,500 characters or fewer.";
  }
  const firstInvalidField = orderedFields.find((field) => Boolean(fieldErrors[field])) ?? null;
  return {
    valid: firstInvalidField === null,
    fieldErrors,
    firstInvalidField
  };
}
function buildProjectInquiryMailto(input, recipientEmail = "info@skyars.com") {
  const subject = `[Project Inquiry] ${input.serviceArea || "Software / IoT"} \u2014 ${input.organization?.trim() ? `${input.name.trim()} (${input.organization.trim()})` : input.name.trim()}`;
  const bodyLines = [
    "Hello Skyars team,",
    "",
    "I would like to discuss a project with Skyars:",
    "",
    `Name: ${input.name.trim()}`,
    `Email: ${input.email.trim()}`,
    `Organization: ${input.organization.trim() || "Not specified"}`,
    `Service Area: ${input.serviceArea.trim()}`,
    `Estimated Scope / Budget: ${input.budgetRange.trim() || "To be discussed"}`,
    `Target Timeline: ${input.timeline.trim() || "Flexible"}`,
    "",
    "Project Summary & Goals:",
    input.projectSummary.trim()
  ];
  return `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    bodyLines.join("\n")
  )}`;
}
function buildCareerApplicationMailto(input, recipientEmail = "info@skyars.com") {
  const subject = `[Career / Internship Inquiry] ${input.roleTitle.trim()} \u2014 ${input.fullName.trim()}`;
  const bodyLines = [
    "Hello Skyars team,",
    "",
    `I am writing to apply for the ${input.roleTitle.trim()} track at Skyars in Bhavnagar.`,
    "",
    `Full Name: ${input.fullName.trim()}`,
    `Email: ${input.email.trim()}`,
    `Role / Track: ${input.roleTitle.trim()}`,
    `GitHub / Portfolio URL: ${input.portfolioUrl.trim()}`,
    "",
    "Relevant Project & Experience Summary:",
    input.experienceNote.trim()
  ];
  return `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    bodyLines.join("\n")
  )}`;
}
function filterCareerOpenings(openings, category) {
  if (category === "All") {
    return [...openings];
  }
  return openings.filter((item) => item.category === category);
}

// src/sections/Careers.tsx
init_FlightlineMark();
init_variants();
import { jsx as jsx14, jsxs as jsxs11 } from "react/jsx-runtime";
var WEB3FORMS_ACCESS_KEY = "c8327219-8450-484e-b0e5-ca7aa7f9341f";
var Careers = ({ asPageHeader = false }) => {
  const prefersReducedMotion = useReducedMotion9();
  const { search } = useRouter();
  const HeadingTag = asPageHeader ? "h1" : "h2";
  const [selectedCategory, setSelectedCategory] = useState4("All");
  const [formState, setFormState] = useState4({
    fullName: "",
    email: "",
    roleTitle: CAREER_OPENINGS[0].title,
    portfolioUrl: "",
    experienceNote: ""
  });
  const [honeypotWebsite, setHoneypotWebsite] = useState4("");
  const [fieldErrors, setFieldErrors] = useState4({});
  const [submitting, setSubmitting] = useState4(false);
  const [submitError, setSubmitError] = useState4(null);
  const [submissionResult, setSubmissionResult] = useState4(null);
  useEffect5(() => {
    if (!search) return;
    const params = new URLSearchParams(search);
    const requestedTrack = params.get("track");
    if (!requestedTrack) return;
    const matchedOpening = CAREER_OPENINGS.find(
      (opening) => opening.id === requestedTrack || opening.title === requestedTrack
    );
    if (matchedOpening) {
      setFormState((prev) => ({ ...prev, roleTitle: matchedOpening.title }));
    }
  }, [search]);
  const formHeadingRef = useRef5(null);
  const fullNameRef = useRef5(null);
  const emailRef = useRef5(null);
  const roleTitleRef = useRef5(null);
  const portfolioUrlRef = useRef5(null);
  const experienceNoteRef = useRef5(null);
  const focusCareerField = (field) => {
    switch (field) {
      case "fullName":
        fullNameRef.current?.focus();
        break;
      case "email":
        emailRef.current?.focus();
        break;
      case "roleTitle":
        roleTitleRef.current?.focus();
        break;
      case "portfolioUrl":
        portfolioUrlRef.current?.focus();
        break;
      case "experienceNote":
        experienceNoteRef.current?.focus();
        break;
    }
  };
  const filteredOpenings = useMemo2(
    () => filterCareerOpenings(CAREER_OPENINGS, selectedCategory),
    [selectedCategory]
  );
  const handleSelectRoleForApplication = (roleTitle) => {
    setFormState((prev) => ({ ...prev, roleTitle }));
    setSubmissionResult(null);
    setSubmitError(null);
    formHeadingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
      fullNameRef.current?.focus();
    }, 150);
  };
  const handleFieldChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };
  const handleApplicationSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitError(null);
    const validation = validateCareerApplication(formState);
    if (!validation.valid) {
      setFieldErrors(validation.fieldErrors);
      if (validation.firstInvalidField) {
        focusCareerField(validation.firstInvalidField);
      }
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: "New Career Application",
          ...formState,
          companyWebsite: honeypotWebsite
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        setSubmitError(
          data.body?.message || data.message || data.error || `Could not send the application right now. You can email it directly to ${SITE_META.email}.`
        );
        return;
      }
      setSubmissionResult({
        message: data.body?.message || data.message || "Your application was sent successfully."
      });
    } catch {
      setSubmitError(
        `Network error while sending application. Your entries are preserved below, or you can send them directly via ${SITE_META.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };
  return /* @__PURE__ */ jsx14("section", { id: "careers", "aria-labelledby": "careers-heading", className: "site-section bg-[var(--color-bg)]", children: /* @__PURE__ */ jsxs11("div", { className: "site-container", children: [
    /* @__PURE__ */ jsxs11(
      motion8.div,
      {
        variants: revealGroup,
        initial: prefersReducedMotion ? false : "hidden",
        animate: asPageHeader ? "visible" : void 0,
        whileInView: asPageHeader ? void 0 : "visible",
        viewport: asPageHeader ? void 0 : REPLAY_VIEWPORT,
        className: "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-10",
        children: [
          /* @__PURE__ */ jsxs11("div", { className: "lg:col-span-7 space-y-3", children: [
            /* @__PURE__ */ jsxs11(motion8.div, { variants: revealSection, className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsx14(FlightlineMark, { variant: "slash", className: "h-3.5 w-6 text-[var(--color-aether-iris)]" }),
              /* @__PURE__ */ jsx14("p", { className: "type-label", children: "Careers & Internships" })
            ] }),
            /* @__PURE__ */ jsxs11(
              HeadingTag,
              {
                id: "careers-heading",
                "aria-label": "Early-career engineering and practical internships in Bhavnagar.",
                className: asPageHeader ? "type-h1 text-[var(--color-text)]" : "type-h2",
                children: [
                  /* @__PURE__ */ jsx14("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx14(motion8.span, { variants: revealLine, className: "block", children: "Early-career engineering &" }) }),
                  /* @__PURE__ */ jsx14("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx14(
                    motion8.span,
                    {
                      variants: revealLine,
                      className: "block text-[var(--color-aether-iris-bright)]",
                      children: "practical internships in Bhavnagar."
                    }
                  ) })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsx14(motion8.p, { variants: revealSection, className: "lg:col-span-5 type-body", children: "These ongoing early-career and internship application tracks invite students and developers who enjoy building real web, mobile, IoT, and automation projects in Bhavnagar. Select a track below to review focus areas or submit an application for review as project cohort capacity opens." })
        ]
      }
    ),
    /* @__PURE__ */ jsx14(
      "div",
      {
        role: "group",
        "aria-label": "Filter career tracks by discipline",
        className: "flex flex-wrap gap-6 border-b border-[var(--color-border)] mb-10",
        children: CAREER_CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category;
          return /* @__PURE__ */ jsxs11(
            "button",
            {
              type: "button",
              "aria-pressed": isSelected,
              onClick: () => setSelectedCategory(category),
              className: `relative pb-3 font-display text-xs font-semibold uppercase tracking-[0.08em] transition-colors duration-150 whitespace-nowrap shrink-0 ${isSelected ? "text-[var(--color-text)]" : "text-[var(--color-muted)] hover:text-[var(--color-text)]"}`,
              children: [
                category,
                isSelected && /* @__PURE__ */ jsx14(
                  motion8.span,
                  {
                    layoutId: prefersReducedMotion ? void 0 : "careers-filter-rail",
                    transition: activeRailTransition,
                    "aria-hidden": "true",
                    className: "absolute bottom-[-1px] left-0 right-0 h-[2px] bg-gradient-to-r from-[var(--color-aether-iris)] to-[var(--color-accent)] [clip-path:polygon(0_0,100%_0,calc(100%-4px)_100%,0_100%)]"
                  }
                )
              ]
            },
            category
          );
        })
      }
    ),
    /* @__PURE__ */ jsxs11("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-12 items-start", children: [
      /* @__PURE__ */ jsx14(
        "ul",
        {
          className: "lg:col-span-7 divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]",
          "aria-label": "Open engineering and internship tracks",
          children: filteredOpenings.map((opening) => {
            const isSelectedTrack = formState.roleTitle === opening.title;
            return /* @__PURE__ */ jsxs11(
              motion8.li,
              {
                layout: prefersReducedMotion ? false : "position",
                variants: revealSection,
                initial: prefersReducedMotion ? false : "hidden",
                whileInView: "visible",
                viewport: REPLAY_VIEWPORT_ITEM,
                className: "group py-7 first:pt-0",
                children: [
                  /* @__PURE__ */ jsxs11("div", { className: "flex flex-wrap items-center justify-between gap-2 mb-2", children: [
                    /* @__PURE__ */ jsxs11("span", { className: "font-display text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-aether-iris-bright)]", children: [
                      opening.category,
                      " \xB7 ",
                      opening.engagement
                    ] }),
                    /* @__PURE__ */ jsx14("span", { className: "text-xs text-[var(--color-muted)]", children: opening.location })
                  ] }),
                  /* @__PURE__ */ jsx14("h2", { className: "type-h3 text-[var(--color-text)] mb-2 group-hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150", children: opening.title }),
                  /* @__PURE__ */ jsx14("p", { className: "text-sm text-[var(--color-muted)] leading-relaxed mb-5", children: opening.summary }),
                  /* @__PURE__ */ jsxs11("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [
                    /* @__PURE__ */ jsx14(
                      "ul",
                      {
                        className: "flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--color-text)]/90",
                        "aria-label": "Core technical focus areas",
                        children: opening.focusAreas.map((area) => /* @__PURE__ */ jsxs11("li", { className: "inline-flex items-center gap-2", children: [
                          /* @__PURE__ */ jsx14(
                            "span",
                            {
                              "aria-hidden": "true",
                              className: "h-1 w-2 bg-[var(--color-aether-iris)]"
                            }
                          ),
                          /* @__PURE__ */ jsx14("span", { children: area })
                        ] }, area))
                      }
                    ),
                    /* @__PURE__ */ jsxs11(
                      Button,
                      {
                        type: "button",
                        variant: isSelectedTrack ? "primary" : "secondary",
                        onClick: () => handleSelectRoleForApplication(opening.title),
                        className: "px-4 py-2 text-xs whitespace-nowrap shrink-0",
                        children: [
                          isSelectedTrack ? "Selected for application" : "Apply for this track",
                          /* @__PURE__ */ jsx14(ArrowUpRight5, { className: "h-3.5 w-3.5", "aria-hidden": "true" })
                        ]
                      }
                    )
                  ] })
                ]
              },
              opening.id
            );
          })
        }
      ),
      /* @__PURE__ */ jsxs11("div", { className: "lg:col-span-5 border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-field)] p-6 md:p-8", children: [
        /* @__PURE__ */ jsx14(
          "h2",
          {
            ref: formHeadingRef,
            tabIndex: -1,
            className: "type-h3 text-[var(--color-text)] mb-2",
            children: "Submit an internship or career inquiry"
          }
        ),
        /* @__PURE__ */ jsxs11("p", { className: "text-xs text-[var(--color-muted)] mb-6 leading-relaxed", children: [
          "Complete the fields below to send your application to Skyars for review. We will respond via ",
          /* @__PURE__ */ jsx14("strong", { className: "text-[var(--color-text)]", children: SITE_META.email }),
          "."
        ] }),
        submissionResult ? /* @__PURE__ */ jsxs11(
          "div",
          {
            role: "status",
            "aria-live": "polite",
            className: "space-y-4 border-t border-[var(--color-border)] pt-6",
            children: [
              /* @__PURE__ */ jsx14("p", { className: "font-display text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-aether-iris-bright)]", children: "Application Forwarded" }),
              /* @__PURE__ */ jsx14("p", { className: "text-sm text-[var(--color-text)] leading-relaxed", children: submissionResult.message }),
              /* @__PURE__ */ jsx14("div", { className: "pt-2 flex flex-col sm:flex-row gap-3", children: /* @__PURE__ */ jsx14(
                Button,
                {
                  type: "button",
                  variant: "secondary",
                  onClick: () => setSubmissionResult(null),
                  children: "Submit another application"
                }
              ) })
            ]
          }
        ) : /* @__PURE__ */ jsxs11("form", { onSubmit: handleApplicationSubmit, noValidate: true, className: "space-y-4", children: [
          /* @__PURE__ */ jsxs11("div", { className: "sr-only", "aria-hidden": "true", children: [
            /* @__PURE__ */ jsx14("label", { htmlFor: "career-companyWebsite", children: "Personal website (leave blank)" }),
            /* @__PURE__ */ jsx14(
              "input",
              {
                id: "career-companyWebsite",
                name: "companyWebsite",
                type: "text",
                tabIndex: -1,
                autoComplete: "off",
                value: honeypotWebsite,
                onChange: (e) => setHoneypotWebsite(e.target.value)
              }
            )
          ] }),
          submitError && /* @__PURE__ */ jsxs11(
            "div",
            {
              role: "alert",
              className: "border border-[var(--color-error)] bg-[var(--color-error-bg)] p-3.5 text-xs text-[var(--color-error)] space-y-2",
              children: [
                /* @__PURE__ */ jsx14("p", { children: submitError }),
                /* @__PURE__ */ jsxs11(
                  "a",
                  {
                    href: buildCareerApplicationMailto(formState),
                    className: "inline-flex items-center gap-1.5 font-semibold underline text-[var(--color-text)]",
                    children: [
                      "Open direct email to ",
                      SITE_META.email,
                      /* @__PURE__ */ jsx14(ExternalLink, { className: "h-3.5 w-3.5", "aria-hidden": "true" })
                    ]
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsxs11("div", { children: [
            /* @__PURE__ */ jsxs11(
              "label",
              {
                htmlFor: "career-fullName",
                className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                children: [
                  "Full name ",
                  /* @__PURE__ */ jsx14("span", { className: "text-[var(--color-accent-hover)]", children: "*" })
                ]
              }
            ),
            /* @__PURE__ */ jsx14(
              "input",
              {
                ref: fullNameRef,
                id: "career-fullName",
                name: "fullName",
                type: "text",
                required: true,
                minLength: 2,
                maxLength: 120,
                autoComplete: "name",
                value: formState.fullName,
                onChange: (e) => handleFieldChange("fullName", e.target.value),
                "aria-invalid": Boolean(fieldErrors.fullName),
                "aria-describedby": fieldErrors.fullName ? "career-fullName-error" : void 0,
                className: "field-input",
                placeholder: "Your full name"
              }
            ),
            fieldErrors.fullName && /* @__PURE__ */ jsx14("p", { id: "career-fullName-error", className: "mt-1 text-xs text-[var(--color-error)]", children: fieldErrors.fullName })
          ] }),
          /* @__PURE__ */ jsxs11("div", { children: [
            /* @__PURE__ */ jsxs11(
              "label",
              {
                htmlFor: "career-email",
                className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                children: [
                  "Email address ",
                  /* @__PURE__ */ jsx14("span", { className: "text-[var(--color-accent-hover)]", children: "*" })
                ]
              }
            ),
            /* @__PURE__ */ jsx14(
              "input",
              {
                ref: emailRef,
                id: "career-email",
                name: "email",
                type: "email",
                required: true,
                maxLength: 160,
                autoComplete: "email",
                value: formState.email,
                onChange: (e) => handleFieldChange("email", e.target.value),
                "aria-invalid": Boolean(fieldErrors.email),
                "aria-describedby": fieldErrors.email ? "career-email-error" : void 0,
                className: "field-input",
                placeholder: "you@example.com"
              }
            ),
            fieldErrors.email && /* @__PURE__ */ jsx14("p", { id: "career-email-error", className: "mt-1 text-xs text-[var(--color-error)]", children: fieldErrors.email })
          ] }),
          /* @__PURE__ */ jsxs11("div", { children: [
            /* @__PURE__ */ jsxs11(
              "label",
              {
                htmlFor: "career-roleTitle",
                className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                children: [
                  "Selected track ",
                  /* @__PURE__ */ jsx14("span", { className: "text-[var(--color-accent-hover)]", children: "*" })
                ]
              }
            ),
            /* @__PURE__ */ jsx14(
              "select",
              {
                ref: roleTitleRef,
                id: "career-roleTitle",
                name: "roleTitle",
                required: true,
                value: formState.roleTitle,
                onChange: (e) => handleFieldChange("roleTitle", e.target.value),
                "aria-invalid": Boolean(fieldErrors.roleTitle),
                "aria-describedby": fieldErrors.roleTitle ? "career-roleTitle-error" : void 0,
                className: "field-input",
                children: CAREER_OPENINGS.map((opening) => /* @__PURE__ */ jsx14("option", { value: opening.title, children: opening.title }, opening.id))
              }
            ),
            fieldErrors.roleTitle && /* @__PURE__ */ jsx14("p", { id: "career-roleTitle-error", className: "mt-1 text-xs text-[var(--color-error)]", children: fieldErrors.roleTitle })
          ] }),
          /* @__PURE__ */ jsxs11("div", { children: [
            /* @__PURE__ */ jsxs11(
              "label",
              {
                htmlFor: "career-portfolioUrl",
                className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                children: [
                  "GitHub, portfolio, or LinkedIn URL",
                  " ",
                  /* @__PURE__ */ jsx14("span", { className: "text-[var(--color-accent-hover)]", children: "*" })
                ]
              }
            ),
            /* @__PURE__ */ jsx14(
              "input",
              {
                ref: portfolioUrlRef,
                id: "career-portfolioUrl",
                name: "portfolioUrl",
                type: "url",
                required: true,
                maxLength: 300,
                autoComplete: "url",
                value: formState.portfolioUrl,
                onChange: (e) => handleFieldChange("portfolioUrl", e.target.value),
                "aria-invalid": Boolean(fieldErrors.portfolioUrl),
                "aria-describedby": fieldErrors.portfolioUrl ? "career-portfolioUrl-error" : void 0,
                className: "field-input",
                placeholder: "https://github.com/yourusername"
              }
            ),
            fieldErrors.portfolioUrl && /* @__PURE__ */ jsx14("p", { id: "career-portfolioUrl-error", className: "mt-1 text-xs text-[var(--color-error)]", children: fieldErrors.portfolioUrl })
          ] }),
          /* @__PURE__ */ jsxs11("div", { children: [
            /* @__PURE__ */ jsxs11(
              "label",
              {
                htmlFor: "career-experienceNote",
                className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                children: [
                  "Project or coursework summary",
                  " ",
                  /* @__PURE__ */ jsx14("span", { className: "text-[var(--color-accent-hover)]", children: "*" })
                ]
              }
            ),
            /* @__PURE__ */ jsx14(
              "textarea",
              {
                ref: experienceNoteRef,
                id: "career-experienceNote",
                name: "experienceNote",
                rows: 3,
                required: true,
                minLength: 20,
                maxLength: 2500,
                value: formState.experienceNote,
                onChange: (e) => handleFieldChange("experienceNote", e.target.value),
                "aria-invalid": Boolean(fieldErrors.experienceNote),
                "aria-describedby": fieldErrors.experienceNote ? "career-experienceNote-error" : void 0,
                className: "field-input",
                placeholder: "Briefly describe a software or hardware project you have built..."
              }
            ),
            fieldErrors.experienceNote && /* @__PURE__ */ jsx14(
              "p",
              {
                id: "career-experienceNote-error",
                className: "mt-1 text-xs text-[var(--color-error)]",
                children: fieldErrors.experienceNote
              }
            )
          ] }),
          /* @__PURE__ */ jsx14(Button, { type: "submit", variant: "primary", disabled: submitting, className: "w-full", children: submitting ? "Sending application..." : "Send Application" }),
          /* @__PURE__ */ jsxs11("p", { className: "text-[11px] text-[var(--color-muted)] leading-relaxed pt-1", children: [
            "Your details are used solely to review your application and respond via",
            " ",
            /* @__PURE__ */ jsx14("span", { className: "text-[var(--color-text)]", children: SITE_META.email }),
            ". Read our",
            " ",
            /* @__PURE__ */ jsx14(
              RouteLink,
              {
                href: "/privacy",
                className: "text-[var(--color-aether-iris-bright)] underline decoration-[var(--color-iris-border)] underline-offset-4 hover:text-[var(--color-text)]",
                children: "Privacy & Data Handling"
              }
            ),
            " ",
            "notice."
          ] })
        ] })
      ] })
    ] })
  ] }) });
};

// src/sections/Contact.tsx
import { useEffect as useEffect6, useRef as useRef6, useState as useState5 } from "react";
import { Check, Copy, ExternalLink as ExternalLink2 } from "lucide-react";
import { motion as motion9, useReducedMotion as useReducedMotion10 } from "motion/react";
init_FlightlineMark();
init_variants();
import { Fragment as Fragment2, jsx as jsx15, jsxs as jsxs12 } from "react/jsx-runtime";
var WEB3FORMS_ACCESS_KEY2 = "c8327219-8450-484e-b0e5-ca7aa7f9341f";
var Contact = ({ asPageHeader = false }) => {
  const prefersReducedMotion = useReducedMotion10();
  const { search } = useRouter();
  const HeadingTag = asPageHeader ? "h1" : "h2";
  const [formState, setFormState] = useState5({
    name: "",
    email: "",
    organization: "",
    serviceArea: SERVICE_AREA_OPTIONS[0],
    budgetRange: BUDGET_OPTIONS[0],
    timeline: TIMELINE_OPTIONS[0],
    projectSummary: ""
  });
  const [honeypotWebsite, setHoneypotWebsite] = useState5("");
  const [fieldErrors, setFieldErrors] = useState5({});
  const [submitting, setSubmitting] = useState5(false);
  const [submitError, setSubmitError] = useState5(null);
  const [submissionResult, setSubmissionResult] = useState5(null);
  useEffect6(() => {
    if (!search) return;
    const params = new URLSearchParams(search);
    const requestedService = params.get("service");
    if (!requestedService) return;
    const matchedService = SERVICE_AREA_OPTIONS.find(
      (opt) => opt.toLowerCase() === requestedService.toLowerCase()
    );
    if (matchedService) {
      setFormState((prev) => ({ ...prev, serviceArea: matchedService }));
    }
  }, [search]);
  const [copyState, setCopyState] = useState5("idle");
  const copyTimeoutRef = useRef6(null);
  const nameRef = useRef6(null);
  const emailRef = useRef6(null);
  const organizationRef = useRef6(null);
  const serviceAreaRef = useRef6(null);
  const budgetRangeRef = useRef6(null);
  const timelineRef = useRef6(null);
  const projectSummaryRef = useRef6(null);
  const focusInquiryField = (field) => {
    switch (field) {
      case "name":
        nameRef.current?.focus();
        break;
      case "email":
        emailRef.current?.focus();
        break;
      case "organization":
        organizationRef.current?.focus();
        break;
      case "serviceArea":
        serviceAreaRef.current?.focus();
        break;
      case "budgetRange":
        budgetRangeRef.current?.focus();
        break;
      case "timeline":
        timelineRef.current?.focus();
        break;
      case "projectSummary":
        projectSummaryRef.current?.focus();
        break;
    }
  };
  useEffect6(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);
  const handleCopyEmail = async () => {
    if (copyTimeoutRef.current !== null) {
      window.clearTimeout(copyTimeoutRef.current);
    }
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
      setCopyState("failed");
      return;
    }
    try {
      await navigator.clipboard.writeText(SITE_META.email);
      setCopyState("copied");
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopyState("idle");
      }, 3e3);
    } catch {
      setCopyState("failed");
    }
  };
  const handleFieldChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitError(null);
    const validation = validateProjectInquiry(formState);
    if (!validation.valid) {
      setFieldErrors(validation.fieldErrors);
      if (validation.firstInvalidField) {
        focusInquiryField(validation.firstInvalidField);
      }
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY2,
          subject: "New Project Inquiry",
          ...formState,
          companyWebsite: honeypotWebsite
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        setSubmitError(
          data.body?.message || data.message || data.error || `Unable to send the inquiry right now. Please use the direct email link to reach ${SITE_META.email}.`
        );
        return;
      }
      setSubmissionResult({
        message: data.body?.message || data.message || "Your project inquiry was sent successfully."
      });
    } catch {
      setSubmitError(
        `Network request failed. Your form entries are preserved below, or you can email us directly at ${SITE_META.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };
  return /* @__PURE__ */ jsx15(
    "section",
    {
      id: "contact",
      "aria-labelledby": "contact-heading",
      className: "site-section bg-[var(--color-field)]",
      children: /* @__PURE__ */ jsxs12("div", { className: "site-container", children: [
        /* @__PURE__ */ jsxs12("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start", children: [
          /* @__PURE__ */ jsxs12("div", { className: "lg:col-span-5 space-y-6", children: [
            /* @__PURE__ */ jsxs12(
              motion9.div,
              {
                variants: revealGroup,
                initial: prefersReducedMotion ? false : "hidden",
                animate: asPageHeader ? "visible" : void 0,
                whileInView: asPageHeader ? void 0 : "visible",
                viewport: asPageHeader ? void 0 : REPLAY_VIEWPORT,
                className: "space-y-3",
                children: [
                  /* @__PURE__ */ jsxs12(motion9.div, { variants: revealSection, className: "flex items-center gap-2.5", children: [
                    /* @__PURE__ */ jsx15(FlightlineMark, { variant: "slash", className: "h-3.5 w-6 text-[var(--color-aether-iris)]" }),
                    /* @__PURE__ */ jsx15("p", { className: "type-label", children: "Start a Conversation" })
                  ] }),
                  /* @__PURE__ */ jsxs12(
                    HeadingTag,
                    {
                      id: "contact-heading",
                      "aria-label": "Tell us what you are building or improving.",
                      className: asPageHeader ? "type-h1 text-[var(--color-text)]" : "type-h2",
                      children: [
                        /* @__PURE__ */ jsx15("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx15(motion9.span, { variants: revealLine, className: "block", children: "Tell us what you are" }) }),
                        /* @__PURE__ */ jsx15("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx15(
                          motion9.span,
                          {
                            variants: revealLine,
                            className: "block text-[var(--color-aether-iris-bright)]",
                            children: "building or improving."
                          }
                        ) })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx15(motion9.p, { variants: revealSection, className: "type-body", children: "Share a brief overview of your project, timeline, and technical goals. Whether you have a complete specification or a rough operational problem, we will help clarify a practical next step." })
                ]
              }
            ),
            /* @__PURE__ */ jsxs12("div", { className: "border-t border-[var(--color-border)] pt-6 space-y-5", children: [
              /* @__PURE__ */ jsxs12("div", { children: [
                /* @__PURE__ */ jsx15("h2", { className: "font-display text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-muted)]", children: "Direct Email" }),
                /* @__PURE__ */ jsxs12("div", { className: "mt-2 flex flex-wrap items-center gap-3", children: [
                  /* @__PURE__ */ jsx15(
                    "a",
                    {
                      href: `mailto:${SITE_META.email}`,
                      className: "font-display text-lg font-medium text-[var(--color-text)] underline decoration-[var(--color-aether-iris)] underline-offset-4 hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150",
                      children: SITE_META.email
                    }
                  ),
                  /* @__PURE__ */ jsx15(
                    "button",
                    {
                      type: "button",
                      onClick: handleCopyEmail,
                      className: "inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--color-iris-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] hover:border-[var(--color-aether-iris)] transition-colors duration-150 whitespace-nowrap shrink-0",
                      children: copyState === "copied" ? /* @__PURE__ */ jsxs12(Fragment2, { children: [
                        /* @__PURE__ */ jsx15(Check, { className: "h-3.5 w-3.5 text-[var(--color-success)]", "aria-hidden": "true" }),
                        /* @__PURE__ */ jsx15("span", { children: "Copied" })
                      ] }) : /* @__PURE__ */ jsxs12(Fragment2, { children: [
                        /* @__PURE__ */ jsx15(Copy, { className: "h-3.5 w-3.5 text-[var(--color-aether-iris-bright)]", "aria-hidden": "true" }),
                        /* @__PURE__ */ jsx15("span", { children: "Copy address" })
                      ] })
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs12("div", { role: "status", "aria-live": "polite", className: "mt-1.5 text-xs", children: [
                  copyState === "copied" && /* @__PURE__ */ jsxs12("span", { className: "text-[var(--color-success)]", children: [
                    "Copied ",
                    SITE_META.email,
                    " to your clipboard."
                  ] }),
                  copyState === "failed" && /* @__PURE__ */ jsxs12("span", { className: "text-[var(--color-error)]", children: [
                    "Clipboard access is unavailable in this browser. Please select or click",
                    " ",
                    /* @__PURE__ */ jsx15("a", { href: `mailto:${SITE_META.email}`, className: "underline text-[var(--color-text)]", children: SITE_META.email }),
                    " ",
                    "directly."
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxs12("div", { className: "pt-2 border-t border-[var(--color-divider)]", children: [
                /* @__PURE__ */ jsx15("h2", { className: "font-display text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-muted)]", children: "Location" }),
                /* @__PURE__ */ jsx15("p", { className: "mt-1 text-sm text-[var(--color-text)]", children: SITE_META.location })
              ] })
            ] }),
            /* @__PURE__ */ jsx15("div", { className: "pt-4 max-w-xs opacity-90", children: /* @__PURE__ */ jsx15(FlightlineMark, { variant: "counterweight" }) })
          ] }),
          /* @__PURE__ */ jsx15("div", { className: "lg:col-span-7 border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-8", children: submissionResult ? /* @__PURE__ */ jsxs12(
            motion9.div,
            {
              role: "status",
              "aria-live": "polite",
              initial: prefersReducedMotion ? false : { opacity: 0, y: 6 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.22 },
              className: "space-y-5",
              children: [
                /* @__PURE__ */ jsxs12("div", { className: "space-y-2 border-b border-[var(--color-divider)] pb-5", children: [
                  /* @__PURE__ */ jsx15("p", { className: "font-display text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-aether-iris-bright)]", children: "Project Inquiry Forwarded" }),
                  /* @__PURE__ */ jsx15("h2", { className: "type-h3 text-[var(--color-text)]", children: "Thank you for reaching out to Skyars." }),
                  /* @__PURE__ */ jsx15("p", { className: "text-sm text-[var(--color-muted)] leading-relaxed", children: submissionResult.message })
                ] }),
                /* @__PURE__ */ jsx15("div", { className: "flex flex-wrap items-center gap-3 pt-1", children: /* @__PURE__ */ jsx15(
                  Button,
                  {
                    type: "button",
                    variant: "secondary",
                    onClick: () => setSubmissionResult(null),
                    children: "Submit another inquiry"
                  }
                ) })
              ]
            }
          ) : /* @__PURE__ */ jsxs12("form", { onSubmit: handleSubmit, noValidate: true, className: "space-y-5", children: [
            /* @__PURE__ */ jsxs12("div", { className: "border-b border-[var(--color-divider)] pb-4", children: [
              /* @__PURE__ */ jsx15("h2", { className: "type-h3 text-[var(--color-text)]", children: "Project Inquiry Form" }),
              /* @__PURE__ */ jsxs12("p", { className: "mt-1 text-xs text-[var(--color-muted)]", children: [
                "Fields marked with ",
                /* @__PURE__ */ jsx15("span", { className: "text-[var(--color-aether-iris-bright)]", children: "*" }),
                " are required."
              ] })
            ] }),
            /* @__PURE__ */ jsxs12("div", { className: "sr-only", "aria-hidden": "true", children: [
              /* @__PURE__ */ jsx15("label", { htmlFor: "contact-companyWebsite", children: "Company website (leave blank)" }),
              /* @__PURE__ */ jsx15(
                "input",
                {
                  id: "contact-companyWebsite",
                  name: "companyWebsite",
                  type: "text",
                  tabIndex: -1,
                  autoComplete: "off",
                  value: honeypotWebsite,
                  onChange: (e) => setHoneypotWebsite(e.target.value)
                }
              )
            ] }),
            submitError && /* @__PURE__ */ jsxs12(
              "div",
              {
                role: "alert",
                className: "border border-[var(--color-error)] bg-[var(--color-error-bg)] p-4 text-xs text-[var(--color-error)] space-y-2",
                children: [
                  /* @__PURE__ */ jsx15("p", { children: submitError }),
                  /* @__PURE__ */ jsxs12(
                    "a",
                    {
                      href: buildProjectInquiryMailto(formState),
                      className: "inline-flex items-center gap-1.5 font-semibold underline text-[var(--color-text)]",
                      children: [
                        "Send prepared inquiry via ",
                        SITE_META.email,
                        /* @__PURE__ */ jsx15(ExternalLink2, { className: "h-3.5 w-3.5", "aria-hidden": "true" })
                      ]
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsxs12("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-5", children: [
              /* @__PURE__ */ jsxs12("div", { children: [
                /* @__PURE__ */ jsxs12(
                  "label",
                  {
                    htmlFor: "contact-name",
                    className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                    children: [
                      "Your name ",
                      /* @__PURE__ */ jsx15("span", { className: "text-[var(--color-accent-hover)]", children: "*" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx15(
                  "input",
                  {
                    ref: nameRef,
                    id: "contact-name",
                    name: "name",
                    type: "text",
                    required: true,
                    minLength: 2,
                    maxLength: 120,
                    autoComplete: "name",
                    value: formState.name,
                    onChange: (e) => handleFieldChange("name", e.target.value),
                    "aria-invalid": Boolean(fieldErrors.name),
                    "aria-describedby": fieldErrors.name ? "contact-name-error" : void 0,
                    className: "field-input",
                    placeholder: "Full name"
                  }
                ),
                fieldErrors.name && /* @__PURE__ */ jsx15("p", { id: "contact-name-error", className: "mt-1.5 text-xs text-[var(--color-error)]", children: fieldErrors.name })
              ] }),
              /* @__PURE__ */ jsxs12("div", { children: [
                /* @__PURE__ */ jsxs12(
                  "label",
                  {
                    htmlFor: "contact-email",
                    className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                    children: [
                      "Work email ",
                      /* @__PURE__ */ jsx15("span", { className: "text-[var(--color-accent-hover)]", children: "*" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx15(
                  "input",
                  {
                    ref: emailRef,
                    id: "contact-email",
                    name: "email",
                    type: "email",
                    required: true,
                    maxLength: 160,
                    autoComplete: "email",
                    value: formState.email,
                    onChange: (e) => handleFieldChange("email", e.target.value),
                    "aria-invalid": Boolean(fieldErrors.email),
                    "aria-describedby": fieldErrors.email ? "contact-email-error" : void 0,
                    className: "field-input",
                    placeholder: "name@company.com"
                  }
                ),
                fieldErrors.email && /* @__PURE__ */ jsx15("p", { id: "contact-email-error", className: "mt-1.5 text-xs text-[var(--color-error)]", children: fieldErrors.email })
              ] })
            ] }),
            /* @__PURE__ */ jsxs12("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-5", children: [
              /* @__PURE__ */ jsxs12("div", { children: [
                /* @__PURE__ */ jsxs12(
                  "label",
                  {
                    htmlFor: "contact-organization",
                    className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                    children: [
                      "Company or organization ",
                      /* @__PURE__ */ jsx15("span", { className: "text-[var(--color-muted)]", children: "(optional)" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx15(
                  "input",
                  {
                    ref: organizationRef,
                    id: "contact-organization",
                    name: "organization",
                    type: "text",
                    maxLength: 140,
                    autoComplete: "organization",
                    value: formState.organization,
                    onChange: (e) => handleFieldChange("organization", e.target.value),
                    "aria-invalid": Boolean(fieldErrors.organization),
                    "aria-describedby": fieldErrors.organization ? "contact-organization-error" : void 0,
                    className: "field-input",
                    placeholder: "Company name"
                  }
                ),
                fieldErrors.organization && /* @__PURE__ */ jsx15(
                  "p",
                  {
                    id: "contact-organization-error",
                    className: "mt-1.5 text-xs text-[var(--color-error)]",
                    children: fieldErrors.organization
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs12("div", { children: [
                /* @__PURE__ */ jsxs12(
                  "label",
                  {
                    htmlFor: "contact-serviceArea",
                    className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                    children: [
                      "Primary service area ",
                      /* @__PURE__ */ jsx15("span", { className: "text-[var(--color-accent-hover)]", children: "*" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx15(
                  "select",
                  {
                    ref: serviceAreaRef,
                    id: "contact-serviceArea",
                    name: "serviceArea",
                    required: true,
                    value: formState.serviceArea,
                    onChange: (e) => handleFieldChange("serviceArea", e.target.value),
                    "aria-invalid": Boolean(fieldErrors.serviceArea),
                    "aria-describedby": fieldErrors.serviceArea ? "contact-serviceArea-error" : void 0,
                    className: "field-input",
                    children: SERVICE_AREA_OPTIONS.map((option) => /* @__PURE__ */ jsx15("option", { value: option, children: option }, option))
                  }
                ),
                fieldErrors.serviceArea && /* @__PURE__ */ jsx15(
                  "p",
                  {
                    id: "contact-serviceArea-error",
                    className: "mt-1.5 text-xs text-[var(--color-error)]",
                    children: fieldErrors.serviceArea
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxs12("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-5", children: [
              /* @__PURE__ */ jsxs12("div", { children: [
                /* @__PURE__ */ jsx15(
                  "label",
                  {
                    htmlFor: "contact-budgetRange",
                    className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                    children: "Engagement scope"
                  }
                ),
                /* @__PURE__ */ jsx15(
                  "select",
                  {
                    ref: budgetRangeRef,
                    id: "contact-budgetRange",
                    name: "budgetRange",
                    value: formState.budgetRange,
                    onChange: (e) => handleFieldChange("budgetRange", e.target.value),
                    className: "field-input",
                    children: BUDGET_OPTIONS.map((option) => /* @__PURE__ */ jsx15("option", { value: option, children: option }, option))
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs12("div", { children: [
                /* @__PURE__ */ jsx15(
                  "label",
                  {
                    htmlFor: "contact-timeline",
                    className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                    children: "Target timeline"
                  }
                ),
                /* @__PURE__ */ jsx15(
                  "select",
                  {
                    ref: timelineRef,
                    id: "contact-timeline",
                    name: "timeline",
                    value: formState.timeline,
                    onChange: (e) => handleFieldChange("timeline", e.target.value),
                    className: "field-input",
                    children: TIMELINE_OPTIONS.map((option) => /* @__PURE__ */ jsx15("option", { value: option, children: option }, option))
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxs12("div", { children: [
              /* @__PURE__ */ jsxs12(
                "label",
                {
                  htmlFor: "contact-projectSummary",
                  className: "block text-xs font-medium text-[var(--color-text)] mb-1.5",
                  children: [
                    "Project goals & requirements",
                    " ",
                    /* @__PURE__ */ jsx15("span", { className: "text-[var(--color-accent-hover)]", children: "*" })
                  ]
                }
              ),
              /* @__PURE__ */ jsx15(
                "textarea",
                {
                  ref: projectSummaryRef,
                  id: "contact-projectSummary",
                  name: "projectSummary",
                  rows: 4,
                  required: true,
                  minLength: 20,
                  maxLength: 3e3,
                  value: formState.projectSummary,
                  onChange: (e) => handleFieldChange("projectSummary", e.target.value),
                  "aria-invalid": Boolean(fieldErrors.projectSummary),
                  "aria-describedby": fieldErrors.projectSummary ? "contact-projectSummary-error" : void 0,
                  className: "field-input",
                  placeholder: "Describe the problem you are solving, any existing systems or hardware involved, and what a successful outcome looks like..."
                }
              ),
              fieldErrors.projectSummary && /* @__PURE__ */ jsx15(
                "p",
                {
                  id: "contact-projectSummary-error",
                  className: "mt-1.5 text-xs text-[var(--color-error)]",
                  children: fieldErrors.projectSummary
                }
              )
            ] }),
            /* @__PURE__ */ jsxs12("div", { className: "pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4", children: [
              /* @__PURE__ */ jsxs12("p", { className: "text-xs text-[var(--color-muted)] leading-relaxed", children: [
                "Submitting this form sends your inquiry to",
                " ",
                /* @__PURE__ */ jsx15("span", { className: "text-[var(--color-text)]", children: SITE_META.email }),
                ". See our",
                " ",
                /* @__PURE__ */ jsx15(
                  RouteLink,
                  {
                    href: "/privacy",
                    className: "text-[var(--color-aether-iris-bright)] underline decoration-[var(--color-iris-border)] underline-offset-4 hover:text-[var(--color-text)]",
                    children: "Privacy & Data Handling"
                  }
                ),
                " ",
                "notice."
              ] }),
              /* @__PURE__ */ jsx15(Button, { type: "submit", variant: "primary", disabled: submitting, className: "shrink-0", children: submitting ? "Sending inquiry..." : "Send Project Inquiry" })
            ] })
          ] }) })
        ] }),
        /* @__PURE__ */ jsxs12(
          "div",
          {
            id: "contact-faq",
            "aria-labelledby": "contact-faq-heading",
            className: "mt-16 md:mt-20 pt-12 border-t border-[var(--color-border)]",
            children: [
              /* @__PURE__ */ jsxs12("div", { className: "flex flex-wrap items-center justify-between gap-4 mb-8", children: [
                /* @__PURE__ */ jsxs12("div", { className: "flex items-center gap-2.5", children: [
                  /* @__PURE__ */ jsx15(
                    FlightlineMark,
                    {
                      variant: "slash",
                      className: "h-3.5 w-6 text-[var(--color-aether-iris)]"
                    }
                  ),
                  /* @__PURE__ */ jsx15("h2", { id: "contact-faq-heading", className: "type-label", children: "Scoping & Delivery FAQ" })
                ] }),
                /* @__PURE__ */ jsx15("p", { className: "text-xs text-[var(--color-muted)]", children: "What to expect when starting an engineering conversation with Skyars" })
              ] }),
              /* @__PURE__ */ jsx15("dl", { className: "grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10", children: ENGINEERING_FAQS.map((faq, idx) => /* @__PURE__ */ jsxs12(
                "div",
                {
                  className: "border-t border-[var(--color-divider)] pt-4 space-y-2",
                  children: [
                    /* @__PURE__ */ jsxs12("dt", { className: "font-display text-sm sm:text-base font-semibold text-[var(--color-text)] flex items-baseline gap-2.5", children: [
                      /* @__PURE__ */ jsxs12("span", { className: "text-xs font-semibold text-[var(--color-aether-iris-bright)] tabular-nums shrink-0", children: [
                        "0",
                        idx + 1
                      ] }),
                      /* @__PURE__ */ jsx15("span", { children: faq.question })
                    ] }),
                    /* @__PURE__ */ jsx15("dd", { className: "text-xs sm:text-sm text-[var(--color-muted)] leading-relaxed", children: faq.answer })
                  ]
                },
                faq.id
              )) })
            ]
          }
        )
      ] })
    }
  );
};

// src/pages/SitePages.tsx
init_FlightlineMark();
init_variants();
import { Fragment as Fragment3, jsx as jsx16, jsxs as jsxs13 } from "react/jsx-runtime";
var HomePage = () => {
  const prefersReducedMotion = useReducedMotion11();
  return /* @__PURE__ */ jsxs13(Fragment3, { children: [
    /* @__PURE__ */ jsx16(Hero, {}),
    /* @__PURE__ */ jsx16(SignalInterlude, {}),
    /* @__PURE__ */ jsx16(
      "section",
      {
        "aria-labelledby": "home-capabilities-heading",
        className: "site-section bg-[var(--color-bg)]",
        children: /* @__PURE__ */ jsxs13("div", { className: "site-container", children: [
          /* @__PURE__ */ jsxs13(
            motion10.div,
            {
              variants: revealGroup,
              initial: prefersReducedMotion ? false : "hidden",
              whileInView: "visible",
              viewport: REPLAY_VIEWPORT,
              className: "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-12 md:mb-16",
              children: [
                /* @__PURE__ */ jsxs13("div", { className: "lg:col-span-7 space-y-3", children: [
                  /* @__PURE__ */ jsxs13(motion10.div, { variants: revealSection, className: "flex items-center gap-2.5", children: [
                    /* @__PURE__ */ jsx16(
                      FlightlineMark,
                      {
                        variant: "slash",
                        className: "h-3.5 w-6 text-[var(--color-aether-iris)]"
                      }
                    ),
                    /* @__PURE__ */ jsx16("p", { className: "type-label", children: "Engineering Capabilities" })
                  ] }),
                  /* @__PURE__ */ jsxs13(
                    "h2",
                    {
                      id: "home-capabilities-heading",
                      "aria-label": "Four core disciplines from client screen to physical edge.",
                      className: "type-h2",
                      children: [
                        /* @__PURE__ */ jsx16("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx16(motion10.span, { variants: revealLine, className: "block", children: "Four core disciplines from" }) }),
                        /* @__PURE__ */ jsx16("span", { "aria-hidden": "true", className: "block overflow-hidden pb-1", children: /* @__PURE__ */ jsx16(
                          motion10.span,
                          {
                            variants: revealLine,
                            className: "block text-[var(--color-aether-iris-bright)]",
                            children: "client screen to physical edge."
                          }
                        ) })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs13(
                  motion10.div,
                  {
                    variants: revealSection,
                    className: "lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4",
                    children: [
                      /* @__PURE__ */ jsx16("p", { className: "type-body", children: "Every system is engineered end-to-end by our team in Bhavnagar\u2014combining modern web and mobile interfaces with reliable APIs and embedded hardware." }),
                      /* @__PURE__ */ jsxs13(Button, { href: "/services", variant: "secondary", className: "shrink-0", children: [
                        "View full service specifications",
                        /* @__PURE__ */ jsx16(ArrowRight2, { className: "h-4 w-4", "aria-hidden": "true" })
                      ] })
                    ]
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx16(
            motion10.div,
            {
              variants: serviceListVariants,
              initial: prefersReducedMotion ? false : "hidden",
              whileInView: "visible",
              viewport: REPLAY_VIEWPORT_ITEM,
              className: "grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8",
              children: SERVICES.map((service, idx) => {
                const indexLabel = String(idx + 1).padStart(2, "0");
                return /* @__PURE__ */ jsxs13(
                  motion10.article,
                  {
                    variants: revealSection,
                    className: "group relative flex flex-col justify-between border border-[var(--color-border)] hover:border-[var(--color-iris-border)] bg-[var(--color-field)]/65 p-6 sm:p-8 transition-colors duration-150",
                    children: [
                      /* @__PURE__ */ jsxs13("div", { className: "space-y-4", children: [
                        /* @__PURE__ */ jsxs13("div", { className: "flex items-center justify-between gap-3", children: [
                          /* @__PURE__ */ jsxs13("span", { className: "font-display text-xs font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)] tabular-nums", children: [
                            indexLabel,
                            " \xB7 ",
                            service.architectureLayer.split("/")[1]?.trim()
                          ] }),
                          /* @__PURE__ */ jsx16(
                            "span",
                            {
                              "aria-hidden": "true",
                              className: "h-[1.5px] w-6 bg-[var(--color-iris-border)] transition-all duration-200 group-hover:w-10 group-hover:bg-[var(--color-aether-iris)]"
                            }
                          )
                        ] }),
                        /* @__PURE__ */ jsx16("h3", { className: "font-display text-xl font-semibold text-[var(--color-text)] group-hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150", children: service.title }),
                        /* @__PURE__ */ jsx16("p", { className: "text-sm text-[var(--color-muted)] leading-relaxed", children: service.summary })
                      ] }),
                      /* @__PURE__ */ jsxs13("div", { className: "mt-6 pt-4 border-t border-[var(--color-divider)] flex flex-wrap items-center justify-between gap-3 text-xs", children: [
                        /* @__PURE__ */ jsx16("span", { className: "text-[var(--color-muted)]", children: service.technicalStack.slice(0, 3).join(" \xB7 ") }),
                        /* @__PURE__ */ jsxs13(
                          RouteLink,
                          {
                            href: `/services#${service.id}`,
                            className: "inline-flex items-center gap-1 font-display font-medium text-[var(--color-aether-iris-bright)] hover:text-[var(--color-text)] transition-colors duration-150 whitespace-nowrap shrink-0",
                            children: [
                              /* @__PURE__ */ jsx16("span", { children: "Inspect deliverables" }),
                              /* @__PURE__ */ jsx16(ArrowUpRight6, { className: "h-3.5 w-3.5", "aria-hidden": "true" })
                            ]
                          }
                        )
                      ] })
                    ]
                  },
                  service.id
                );
              })
            }
          )
        ] })
      }
    ),
    /* @__PURE__ */ jsx16(
      "section",
      {
        "aria-labelledby": "home-studio-gateway-heading",
        className: "site-section bg-[var(--color-field)] border-t border-[var(--color-border)]",
        children: /* @__PURE__ */ jsxs13("div", { className: "site-container space-y-14 md:space-y-16", children: [
          /* @__PURE__ */ jsxs13("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start", children: [
            /* @__PURE__ */ jsxs13("div", { className: "lg:col-span-6 space-y-4", children: [
              /* @__PURE__ */ jsxs13("div", { className: "flex items-center gap-2.5", children: [
                /* @__PURE__ */ jsx16(
                  FlightlineMark,
                  {
                    variant: "slash",
                    className: "h-3.5 w-6 text-[var(--color-aether-iris)]"
                  }
                ),
                /* @__PURE__ */ jsx16("p", { className: "type-label", children: "Engineering Culture & Process" })
              ] }),
              /* @__PURE__ */ jsxs13("h2", { id: "home-studio-gateway-heading", className: "type-h2", children: [
                "Direct engineering collaboration from",
                " ",
                /* @__PURE__ */ jsx16("span", { className: "text-[var(--color-aether-iris-bright)]", children: "Bhavnagar to production handover." })
              ] }),
              /* @__PURE__ */ jsx16("p", { className: "type-body", children: "We work directly with founders and operational teams without layers of account management. Every engagement follows a four-stage delivery rhythm\u2014from technical discovery and milestone builds to end-to-end validation and full repository handover." }),
              /* @__PURE__ */ jsxs13("div", { className: "pt-2 flex flex-wrap items-center gap-3.5", children: [
                /* @__PURE__ */ jsxs13(Button, { href: "/about", variant: "secondary", children: [
                  "About Skyars & Our Process",
                  /* @__PURE__ */ jsx16(ArrowRight2, { className: "h-4 w-4", "aria-hidden": "true" })
                ] }),
                /* @__PURE__ */ jsxs13(Button, { href: "/careers", variant: "ghost", children: [
                  "Explore ",
                  CAREER_OPENINGS.length,
                  " open career tracks",
                  /* @__PURE__ */ jsx16(ArrowUpRight6, { className: "h-4 w-4", "aria-hidden": "true" })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx16("div", { className: "lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5", children: PROCESS_STEPS.map((step) => /* @__PURE__ */ jsxs13(
              "div",
              {
                className: "border-l border-[var(--color-iris-border)] pl-4 py-1 space-y-1.5",
                children: [
                  /* @__PURE__ */ jsx16("span", { className: "font-display text-xs font-semibold text-[var(--color-aether-iris-bright)] tabular-nums block", children: step.stepNumber }),
                  /* @__PURE__ */ jsx16("h3", { className: "font-display text-base font-semibold text-[var(--color-text)]", children: step.title }),
                  /* @__PURE__ */ jsx16("p", { className: "text-xs text-[var(--color-muted)] leading-relaxed", children: step.outcome })
                ]
              },
              step.stepNumber
            )) })
          ] }),
          /* @__PURE__ */ jsxs13("div", { className: "border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-bg)]/80 p-6 sm:p-8 md:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6", children: [
            /* @__PURE__ */ jsxs13("div", { className: "space-y-2 max-w-2xl", children: [
              /* @__PURE__ */ jsx16("p", { className: "type-label", children: "Ready to Scope a Build?" }),
              /* @__PURE__ */ jsx16("h2", { className: "type-h3 sm:text-2xl text-[var(--color-text)]", children: "Share your software, IoT hardware, or workflow requirements with our engineering team." }),
              /* @__PURE__ */ jsxs13("p", { className: "text-sm text-[var(--color-muted)]", children: [
                "Direct response from ",
                SITE_META.location,
                " \xB7 ",
                SITE_META.email
              ] })
            ] }),
            /* @__PURE__ */ jsxs13("div", { className: "flex flex-wrap items-center gap-3.5 shrink-0", children: [
              /* @__PURE__ */ jsxs13(Button, { href: "/contact", variant: "primary", className: "px-6 py-3.5", children: [
                "Start a project inquiry",
                /* @__PURE__ */ jsx16(ArrowRight2, { className: "h-4 w-4", "aria-hidden": "true" })
              ] }),
              /* @__PURE__ */ jsx16(Button, { href: "/services", variant: "secondary", className: "px-5 py-3.5", children: "Compare capabilities" })
            ] })
          ] })
        ] })
      }
    )
  ] });
};
var ServicesPage = () => {
  return /* @__PURE__ */ jsxs13(Fragment3, { children: [
    /* @__PURE__ */ jsx16(Services, { asPageHeader: true }),
    /* @__PURE__ */ jsx16(SignalInterlude, {}),
    /* @__PURE__ */ jsx16(
      "section",
      {
        "aria-labelledby": "services-cta-heading",
        className: "site-section bg-[var(--color-bg)] border-t border-[var(--color-border)]",
        children: /* @__PURE__ */ jsx16("div", { className: "site-container", children: /* @__PURE__ */ jsxs13("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-field)] p-6 sm:p-8 md:p-10", children: [
          /* @__PURE__ */ jsxs13("div", { className: "lg:col-span-7 space-y-3", children: [
            /* @__PURE__ */ jsxs13("div", { className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsx16(
                FlightlineMark,
                {
                  variant: "slash",
                  className: "h-3.5 w-6 text-[var(--color-aether-iris)]"
                }
              ),
              /* @__PURE__ */ jsx16("p", { className: "type-label", children: "Custom Architecture & Scoping" })
            ] }),
            /* @__PURE__ */ jsx16("h2", { id: "services-cta-heading", className: "type-h2", children: "Need a system that bridges multiple capabilities?" }),
            /* @__PURE__ */ jsx16("p", { className: "type-body", children: "Many of our engagements combine web dashboards, mobile field apps, and connected hardware telemetry. Review how we structure milestones or start a conversation with our engineers." })
          ] }),
          /* @__PURE__ */ jsxs13("div", { className: "lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-4", children: [
            /* @__PURE__ */ jsxs13(Button, { href: "/contact", variant: "primary", className: "px-6 py-3.5", children: [
              "Scope your project",
              /* @__PURE__ */ jsx16(ArrowRight2, { className: "h-4 w-4", "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ jsx16(Button, { href: "/about#process", variant: "secondary", className: "px-5 py-3.5", children: "Review delivery process" })
          ] })
        ] }) })
      }
    )
  ] });
};
var AboutPage = () => {
  return /* @__PURE__ */ jsxs13(Fragment3, { children: [
    /* @__PURE__ */ jsx16(About, { asPageHeader: true }),
    /* @__PURE__ */ jsx16(Process, {}),
    /* @__PURE__ */ jsx16(
      "section",
      {
        "aria-labelledby": "about-cta-heading",
        className: "site-section bg-[var(--color-field)] border-t border-[var(--color-border)]",
        children: /* @__PURE__ */ jsx16("div", { className: "site-container", children: /* @__PURE__ */ jsxs13("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center", children: [
          /* @__PURE__ */ jsxs13("div", { className: "lg:col-span-7 space-y-2", children: [
            /* @__PURE__ */ jsx16("p", { className: "type-label", children: "Work With Skyars" }),
            /* @__PURE__ */ jsx16("h2", { id: "about-cta-heading", className: "type-h2", children: "Partner with our engineering team or join us in Bhavnagar." }),
            /* @__PURE__ */ jsx16("p", { className: "type-body", children: "Whether you are scoping a new product build or looking for a hands-on engineering internship across web, IoT, or Python automation, we would love to hear from you." })
          ] }),
          /* @__PURE__ */ jsxs13("div", { className: "lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-4", children: [
            /* @__PURE__ */ jsxs13(Button, { href: "/contact", variant: "primary", className: "px-6 py-3.5", children: [
              "Start a project",
              /* @__PURE__ */ jsx16(ArrowRight2, { className: "h-4 w-4", "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ jsxs13(Button, { href: "/careers", variant: "secondary", className: "px-5 py-3.5", children: [
              "View open career tracks (",
              ENGINEERING_PRINCIPLES.length + 1,
              ")"
            ] })
          ] })
        ] }) })
      }
    )
  ] });
};
var CareersPage = () => {
  return /* @__PURE__ */ jsx16(Careers, { asPageHeader: true });
};
var ContactPage = () => {
  return /* @__PURE__ */ jsx16(Contact, { asPageHeader: true });
};
var PRIVACY_SECTIONS = [
  {
    code: "01",
    title: "Information You Submit Voluntarily",
    body: "When you use the Project Inquiry form on /contact, we collect your name, work email address, optional company or organization name, selected service area, engagement scope, target timeline, and project summary. When you use the Career & Internship form on /careers, we collect your full name, email address, selected engineering track, GitHub/portfolio/LinkedIn URL, and project or coursework summary."
  },
  {
    code: "02",
    title: "How Submissions Are Processed & Delivered",
    body: "Form submissions are validated in your browser and by our Node.js server (/api/inquiries and /api/applications). When an external notification relay (CONTACT_WEBHOOK_URL) is configured in production, the server forwards your validated submission over HTTPS to the Skyars team. When no external webhook is configured, the server returns a pre-formatted mailto:info@skyars.com link so you can complete delivery directly through your own email client."
  },
  {
    code: "03",
    title: "Transient Server Memory & Rate-Limiting",
    body: "To prevent accidental duplicate submissions and automated spam, the Express server maintains a short-lived, in-memory validation buffer (capped at 500 entries) and per-IP rate-limiting counters (resetting every 60 seconds). This in-memory runtime state is transient, is cleared whenever the server restarts or redeploys, and is not a persistent database."
  },
  {
    code: "04",
    title: "Cookies, Trackers & Third-Party Requests",
    body: "Skyars does not run advertising networks, behavioral tracking pixels, third-party analytics scripts, or marketing cookies on skyars.com. Your browser makes standard web requests to load typography from Google Fonts (fonts.googleapis.com and fonts.gstatic.com)."
  },
  {
    code: "05",
    title: "Inbox Retention & Data Requests",
    body: "Inquiries and applications delivered to info@skyars.com or an owner-configured webhook are reviewed by the Skyars team in Bhavnagar, Gujarat for project scoping or candidate evaluation. Specific long-term archive retention schedules are governed by the studio owner\u2019s email and operational records policy (Owner Confirmation Required for formal legal retention periods). You may request access, correction, or deletion of any message you have sent us by emailing info@skyars.com."
  }
];
var PrivacyPage = () => {
  return /* @__PURE__ */ jsx16(
    "section",
    {
      id: "privacy",
      "aria-labelledby": "privacy-heading",
      className: "site-section bg-[var(--color-bg)]",
      children: /* @__PURE__ */ jsxs13("div", { className: "site-container space-y-12 md:space-y-16", children: [
        /* @__PURE__ */ jsxs13("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end border-b border-[var(--color-border)] pb-10", children: [
          /* @__PURE__ */ jsxs13("div", { className: "lg:col-span-7 space-y-3", children: [
            /* @__PURE__ */ jsxs13("div", { className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsx16(
                FlightlineMark,
                {
                  variant: "slash",
                  className: "h-3.5 w-6 text-[var(--color-aether-iris)]"
                }
              ),
              /* @__PURE__ */ jsx16("p", { className: "type-label", children: "Privacy & Data Handling" })
            ] }),
            /* @__PURE__ */ jsxs13("h1", { id: "privacy-heading", className: "type-h1 text-[var(--color-text)]", children: [
              "Transparent data handling for",
              " ",
              /* @__PURE__ */ jsx16("span", { className: "text-[var(--color-aether-iris-bright)]", children: SITE_META.domain }),
              "."
            ] })
          ] }),
          /* @__PURE__ */ jsxs13("div", { className: "lg:col-span-5 space-y-3", children: [
            /* @__PURE__ */ jsx16("p", { className: "type-body", children: "This page explains exactly what information is collected when you interact with Skyars, how project inquiries and career applications are transmitted, and how to contact us regarding your data." }),
            /* @__PURE__ */ jsxs13("p", { className: "text-xs text-[var(--color-muted)]", children: [
              "Data Controller Contact:",
              " ",
              /* @__PURE__ */ jsx16(
                "a",
                {
                  href: `mailto:${SITE_META.email}`,
                  className: "text-[var(--color-text)] underline decoration-[var(--color-aether-iris)] underline-offset-4 hover:text-[var(--color-aether-iris-bright)]",
                  children: SITE_META.email
                }
              ),
              " ",
              "\xB7 ",
              SITE_META.location
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx16("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8", children: PRIVACY_SECTIONS.map((item) => /* @__PURE__ */ jsxs13(
          "article",
          {
            className: "border border-[var(--color-border)] bg-[var(--color-field)]/70 p-6 sm:p-8 space-y-3",
            children: [
              /* @__PURE__ */ jsxs13("div", { className: "flex items-center justify-between gap-2", children: [
                /* @__PURE__ */ jsxs13("span", { className: "font-display text-xs font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)] tabular-nums", children: [
                  item.code,
                  " / DATA GOVERNANCE"
                ] }),
                /* @__PURE__ */ jsx16("span", { "aria-hidden": "true", className: "h-[1.5px] w-6 bg-[var(--color-iris-border)]" })
              ] }),
              /* @__PURE__ */ jsx16("h2", { className: "font-display text-lg font-semibold text-[var(--color-text)]", children: item.title }),
              /* @__PURE__ */ jsx16("p", { className: "text-sm text-[var(--color-muted)] leading-relaxed", children: item.body })
            ]
          },
          item.code
        )) }),
        /* @__PURE__ */ jsxs13("div", { className: "border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-field)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6", children: [
          /* @__PURE__ */ jsxs13("div", { className: "space-y-1.5 max-w-2xl", children: [
            /* @__PURE__ */ jsx16("h2", { className: "type-h3 text-[var(--color-text)]", children: "Questions about privacy or data removal?" }),
            /* @__PURE__ */ jsxs13("p", { className: "text-sm text-[var(--color-muted)]", children: [
              "Email ",
              /* @__PURE__ */ jsx16("span", { className: "text-[var(--color-text)]", children: SITE_META.email }),
              " with the email address or reference ID from your inquiry and our team in ",
              SITE_META.location,
              " ",
              "will assist you directly."
            ] })
          ] }),
          /* @__PURE__ */ jsxs13("div", { className: "flex flex-wrap items-center gap-3 shrink-0", children: [
            /* @__PURE__ */ jsxs13(Button, { href: `mailto:${SITE_META.email}?subject=Privacy%20Inquiry%20%E2%80%94%20Skyars`, variant: "primary", children: [
              "Email ",
              SITE_META.email
            ] }),
            /* @__PURE__ */ jsx16(Button, { href: "/contact", variant: "secondary", children: "Return to Contact" })
          ] })
        ] })
      ] })
    }
  );
};

// src/App.tsx
init_variants();
import { jsx as jsx17, jsxs as jsxs14 } from "react/jsx-runtime";
var RouteViewport = () => {
  const { routeKey } = useRouter();
  const prefersReducedMotion = useReducedMotion12();
  const [hasHydrated, setHasHydrated] = useState6(false);
  useEffect7(() => {
    setHasHydrated(true);
  }, []);
  const renderPage = () => {
    switch (routeKey) {
      case "/":
        return /* @__PURE__ */ jsx17(HomePage, {});
      case "/services":
        return /* @__PURE__ */ jsx17(ServicesPage, {});
      case "/about":
        return /* @__PURE__ */ jsx17(AboutPage, {});
      case "/careers":
        return /* @__PURE__ */ jsx17(CareersPage, {});
      case "/contact":
        return /* @__PURE__ */ jsx17(ContactPage, {});
      case "/privacy":
        return /* @__PURE__ */ jsx17(PrivacyPage, {});
      case "/404":
      default:
        return /* @__PURE__ */ jsx17(NotFoundPage, {});
    }
  };
  return /* @__PURE__ */ jsx17(
    motion11.div,
    {
      initial: !hasHydrated || prefersReducedMotion ? false : { opacity: 0, y: 6 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.2, ease: EASE_OUT_EXPO },
      children: renderPage()
    },
    routeKey
  );
};
function App({ initialUrl }) {
  return /* @__PURE__ */ jsx17(MotionConfig, { reducedMotion: "user", children: /* @__PURE__ */ jsx17(RouterProvider, { initialUrl, children: /* @__PURE__ */ jsxs14("div", { className: "min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)]", children: [
    /* @__PURE__ */ jsx17(Header, {}),
    /* @__PURE__ */ jsx17("main", { id: "main-content", className: "flex-1 focus:outline-none", tabIndex: -1, children: /* @__PURE__ */ jsx17(RouteViewport, {}) }),
    /* @__PURE__ */ jsx17(Footer, {})
  ] }) }) });
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var STATIC_ASSET_EXTENSION_PATTERN = /\.(?:png|jpe?g|svg|webp|gif|ico|css|js|mjs|map|json|xml|txt|woff2?|ttf|otf|eot|mp4|webm|pdf|md)$/i;
function registerHtmlRouteHandler(app, options = {}) {
  const defaultTemplatePath = options.templatePath ?? path.resolve(__dirname, "index.html");
  app.get("*", async (req, res, next) => {
    try {
      if (req.path.startsWith("/@") || req.path.startsWith("/__vite") || req.path.startsWith("/src/") || req.path.startsWith("/node_modules/")) {
        next();
        return;
      }
      if (STATIC_ASSET_EXTENSION_PATTERN.test(req.path)) {
        res.status(404).type("text/plain").send("Not Found");
        return;
      }
      const rawSearch = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
      const resolved = resolveRouteLocation(req.path, rawSearch);
      if (resolved.redirectTo) {
        res.redirect(301, resolved.redirectTo);
        return;
      }
      let templateHtml = fs.readFileSync(defaultTemplatePath, "utf8");
      if (options.transformHtmlTemplate) {
        templateHtml = await options.transformHtmlTemplate(req.originalUrl, templateHtml);
      }
      const renderedAppHtml = renderToString(
        React11.createElement(App, {
          initialUrl: {
            pathname: resolved.pathname,
            search: resolved.search
          }
        })
      );
      const routeMeta = getPageMetadataForHostname(resolved.meta, req.hostname);
      const finalHtml = injectRouteHeadAndBodyHtml(
        templateHtml,
        routeMeta,
        resolved.routeKey,
        renderedAppHtml
      );
      const statusCode = resolved.routeKey === "/404" ? 404 : 200;
      res.status(statusCode).set("Content-Type", "text/html; charset=utf-8").send(finalHtml);
    } catch (error) {
      next(error);
    }
  });
}
function createApp(options = {}) {
  const app = express();
  const inquiries = [];
  const applications = [];
  const rateLimitMax = options.rateLimitMaxPerMinute ?? 20;
  const webhookTimeoutMs = options.webhookTimeoutMs ?? 8e3;
  const duplicateWindowMs = options.duplicateWindowMs ?? 6e4;
  const ipBuckets = /* @__PURE__ */ new Map();
  const recentFingerprints = /* @__PURE__ */ new Map();
  app.disable("x-powered-by");
  const resolvedTrustProxy = options.trustProxy !== void 0 ? options.trustProxy : process.env.TRUST_PROXY === "1" || process.env.TRUST_PROXY === "true" ? 1 : false;
  app.set("trust proxy", resolvedTrustProxy);
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("X-DNS-Prefetch-Control", "on");
    next();
  });
  app.use((req, res, next) => {
    const hostname = req.hostname.toLowerCase().replace(/\.$/, "");
    if (hostname === "skyars.in" || hostname === "www.skyars.in" || hostname === "www.skyars.com") {
      res.redirect(301, `https://skyars.com${req.originalUrl}`);
      return;
    }
    next();
  });
  app.use(express.json({ limit: "32kb" }));
  app.use((err, _req, res, next) => {
    if (err && err.type === "entity.too.large") {
      res.status(413).json({
        error: "Request payload exceeds the 32KB limit."
      });
      return;
    }
    if (err instanceof SyntaxError && "status" in err && err.status === 400) {
      res.status(400).json({
        error: "Malformed JSON request body."
      });
      return;
    }
    next(err);
  });
  function pruneExpiredBuckets(now) {
    if (ipBuckets.size >= 250) {
      for (const [key, bucket] of ipBuckets.entries()) {
        if (now > bucket.resetAt) {
          ipBuckets.delete(key);
        }
      }
      if (ipBuckets.size > 2e3) {
        const oldestKey = ipBuckets.keys().next().value;
        if (oldestKey) {
          ipBuckets.delete(oldestKey);
        }
      }
    }
    if (recentFingerprints.size >= 100) {
      for (const [fp, entry] of recentFingerprints.entries()) {
        if (now > entry.expiresAt) {
          recentFingerprints.delete(fp);
        }
      }
    }
  }
  function checkRateLimit(req, res) {
    const ip = req.ip || "local";
    const now = Date.now();
    pruneExpiredBuckets(now);
    const current = ipBuckets.get(ip);
    if (!current || now > current.resetAt) {
      ipBuckets.set(ip, { count: 1, resetAt: now + 6e4 });
      return true;
    }
    if (current.count >= rateLimitMax) {
      res.status(429).json({
        error: "Too many submissions from this address. Please wait a minute or email info@skyars.com directly."
      });
      return false;
    }
    current.count += 1;
    return true;
  }
  function isDuplicateSubmission(fingerprint) {
    if (duplicateWindowMs <= 0) return { duplicate: false };
    const now = Date.now();
    const existing = recentFingerprints.get(fingerprint);
    if (existing && now <= existing.expiresAt) {
      return { duplicate: true, mailtoUrl: existing.mailtoUrl };
    }
    return { duplicate: false };
  }
  function recordSubmissionFingerprint(fingerprint, mailtoUrl) {
    if (duplicateWindowMs <= 0) return;
    recentFingerprints.set(fingerprint, {
      expiresAt: Date.now() + duplicateWindowMs,
      mailtoUrl
    });
  }
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok"
    });
  });
  app.post("/api/inquiries", async (req, res) => {
    if (!checkRateLimit(req, res)) return;
    const body = req.body ?? {};
    if (typeof body.companyWebsite === "string" && body.companyWebsite.trim().length > 0) {
      res.status(400).json({
        error: "Automated submission rejected."
      });
      return;
    }
    const normalized = {
      name: typeof body.name === "string" ? body.name.trim() : "",
      email: typeof body.email === "string" ? body.email.trim() : "",
      organization: typeof body.organization === "string" ? body.organization.trim() : "",
      serviceArea: typeof body.serviceArea === "string" ? body.serviceArea.trim() : "",
      budgetRange: typeof body.budgetRange === "string" ? body.budgetRange.trim() : "",
      timeline: typeof body.timeline === "string" ? body.timeline.trim() : "",
      projectSummary: typeof body.projectSummary === "string" ? body.projectSummary.trim() : ""
    };
    const validation = validateProjectInquiry(normalized);
    if (!validation.valid) {
      res.status(400).json({
        error: "Please check the highlighted form fields and try again.",
        fieldErrors: validation.fieldErrors,
        firstInvalidField: validation.firstInvalidField
      });
      return;
    }
    const mailtoUrl = buildProjectInquiryMailto(normalized);
    const fingerprint = `inq:${normalized.email.toLowerCase()}:${normalized.serviceArea}:${normalized.projectSummary}`;
    const dupCheck = isDuplicateSubmission(fingerprint);
    if (dupCheck.duplicate) {
      res.status(409).json({
        error: "This exact project inquiry was just submitted moments ago. You can use the prepared email link below to contact info@skyars.com directly.",
        duplicate: true,
        mailtoUrl: dupCheck.mailtoUrl ?? mailtoUrl
      });
      return;
    }
    const webhookUrl = (options.webhookUrl ?? process.env.CONTACT_WEBHOOK_URL ?? "").trim();
    let deliveryMode = "mailto-required";
    if (webhookUrl) {
      try {
        const webhookResponse = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(webhookTimeoutMs),
          body: JSON.stringify({
            type: "project_inquiry",
            submittedAt: (/* @__PURE__ */ new Date()).toISOString(),
            inquiry: normalized
          })
        });
        if (!webhookResponse.ok) {
          res.status(502).json({
            error: "Our notification relay could not complete delivery right now. Please send your inquiry directly to info@skyars.com using the prepared email link.",
            mailtoUrl
          });
          return;
        }
        deliveryMode = "webhook";
      } catch {
        res.status(502).json({
          error: "Unable to reach the configured notification relay. Please use the prepared email link to contact info@skyars.com directly.",
          mailtoUrl
        });
        return;
      }
    }
    recordSubmissionFingerprint(fingerprint, mailtoUrl);
    const record = {
      id: `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      payload: normalized,
      deliveryMode
    };
    inquiries.push(record);
    if (inquiries.length > 500) {
      inquiries.shift();
    }
    res.status(201).json({
      status: "validated",
      inquiryId: record.id,
      deliveryMode,
      mailtoUrl,
      message: deliveryMode === "webhook" ? "Your project inquiry has been forwarded to the Skyars engineering team." : 'Your project details have been validated and formatted. Because no automated email relay is configured on this environment, please click "Open in Email Client" below to send your message directly to info@skyars.com.'
    });
  });
  app.post("/api/applications", async (req, res) => {
    if (!checkRateLimit(req, res)) return;
    const body = req.body ?? {};
    if (typeof body.companyWebsite === "string" && body.companyWebsite.trim().length > 0) {
      res.status(400).json({
        error: "Automated submission rejected."
      });
      return;
    }
    const normalized = {
      fullName: typeof body.fullName === "string" ? body.fullName.trim() : "",
      email: typeof body.email === "string" ? body.email.trim() : "",
      roleTitle: typeof body.roleTitle === "string" ? body.roleTitle.trim() : "",
      portfolioUrl: typeof body.portfolioUrl === "string" ? body.portfolioUrl.trim() : "",
      experienceNote: typeof body.experienceNote === "string" ? body.experienceNote.trim() : ""
    };
    const validation = validateCareerApplication(normalized);
    if (!validation.valid) {
      res.status(400).json({
        error: "Please check the highlighted application fields and try again.",
        fieldErrors: validation.fieldErrors,
        firstInvalidField: validation.firstInvalidField
      });
      return;
    }
    const mailtoUrl = buildCareerApplicationMailto(normalized);
    const fingerprint = `app:${normalized.email.toLowerCase()}:${normalized.roleTitle}:${normalized.portfolioUrl}`;
    const dupCheck = isDuplicateSubmission(fingerprint);
    if (dupCheck.duplicate) {
      res.status(409).json({
        error: "This exact application was just submitted moments ago. You can use the prepared email link below to send your application to info@skyars.com.",
        duplicate: true,
        mailtoUrl: dupCheck.mailtoUrl ?? mailtoUrl
      });
      return;
    }
    const webhookUrl = (options.webhookUrl ?? process.env.CONTACT_WEBHOOK_URL ?? "").trim();
    let deliveryMode = "mailto-required";
    if (webhookUrl) {
      try {
        const webhookResponse = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(webhookTimeoutMs),
          body: JSON.stringify({
            type: "career_application",
            submittedAt: (/* @__PURE__ */ new Date()).toISOString(),
            application: normalized
          })
        });
        if (!webhookResponse.ok) {
          res.status(502).json({
            error: "Our application relay could not complete delivery right now. Please send your application directly to info@skyars.com using the prepared email link.",
            mailtoUrl
          });
          return;
        }
        deliveryMode = "webhook";
      } catch {
        res.status(502).json({
          error: "Unable to reach the configured application relay. Please use the prepared email link to contact info@skyars.com directly.",
          mailtoUrl
        });
        return;
      }
    }
    recordSubmissionFingerprint(fingerprint, mailtoUrl);
    const record = {
      id: `app_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      payload: normalized,
      deliveryMode
    };
    applications.push(record);
    if (applications.length > 500) {
      applications.shift();
    }
    res.status(201).json({
      status: "validated",
      applicationId: record.id,
      deliveryMode,
      mailtoUrl,
      message: deliveryMode === "webhook" ? "Your application has been forwarded to the Skyars team." : 'Your application details have been validated and formatted. To complete submission, please click "Send Application via Email" below to email info@skyars.com directly.'
    });
  });
  app.all("/api/*", (_req, res) => {
    res.status(404).json({
      error: "API endpoint not found."
    });
  });
  if (options.enableRouteHtml) {
    const publicDir = path.resolve(__dirname, "public");
    app.use(express.static(publicDir, { index: false }));
    registerHtmlRouteHandler(app, {
      transformHtmlTemplate: options.transformHtmlTemplate
    });
  }
  return { app, inquiries, applications };
}
async function startServer() {
  const { app } = createApp();
  const distIndexHtml = path.resolve(__dirname, "dist", "index.html");
  const isProd = process.env.NODE_ENV === "production" || path.basename(__filename) === "server.js" && fs.existsSync(distIndexHtml);
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom"
    });
    app.use(vite.middlewares);
    registerHtmlRouteHandler(app, {
      templatePath: path.resolve(__dirname, "index.html"),
      transformHtmlTemplate: (url, html) => vite.transformIndexHtml(url, html)
    });
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath, { index: false }));
    registerHtmlRouteHandler(app, {
      templatePath: path.join(distPath, "index.html")
    });
  }
  const port = Number(process.env.PORT) || 3e3;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Skyars server listening on http://0.0.0.0:${port}`);
  });
}
var isMainModule = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMainModule) {
  startServer();
}
export {
  createApp,
  registerHtmlRouteHandler,
  startServer
};
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
