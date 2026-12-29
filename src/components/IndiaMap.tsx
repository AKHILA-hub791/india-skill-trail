import { useEffect, useRef } from "react";
import { select } from "d3-selection";
import "d3-transition";
import { zoom, zoomIdentity, type ZoomBehavior } from "d3-zoom";
import { Minus, Plus, Maximize } from "lucide-react";

import mapData from "@/data/india-map.json";
import { PLACES } from "@/data/places";
import { LandmarkIcon } from "@/components/landmarks";
import { landmarkPhoto } from "@/data/landmark-photos";
import { stampFor } from "@/data/stamps";
import type { PlaceStatus } from "@/lib/progress";
import { cn } from "@/lib/utils";

export type PinStatus = PlaceStatus;

type Props = {
  statuses: PinStatus[];
  currentIndex: number;
  onSelect: (index: number) => void;
};

const pins = mapData.pins as Record<string, { x: number; y: number; label?: string }>;
const points = PLACES.map((place) => pins[place.id] ?? { x: 0, y: 0 });
const PIN_RADIUS = 13;
const CHAR_WIDTH = 8;
const placeStates = new Map(PLACES.map((place, index) => [place.state, index]));

/** Gently curved dashed trail through every stop. */
const trail = points
  .map((p, i) => {
    const prev = points[i - 1];
    if (!prev) return `M${p.x} ${p.y}`;
    const mx = (prev.x + p.x) / 2;
    const my = (prev.y + p.y) / 2;
    const bend = 0.18;
    const cx = mx - (p.y - prev.y) * bend;
    const cy = my + (p.x - prev.x) * bend;
    return `Q${cx.toFixed(0)} ${cy.toFixed(0)} ${p.x} ${p.y}`;
  })
  .join(" ");

export function IndiaMap({ statuses, currentIndex, onSelect }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const layerRef = useRef<SVGGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const layer = layerRef.current;
    if (!svg || !layer) return;
    const behavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 6])
      .translateExtent([
        [0, 0],
        [mapData.width, mapData.height],
      ])
      .on("zoom", (event) => {
        layer.setAttribute("transform", String(event.transform));
      });
    zoomRef.current = behavior;
    const selection = select(svg);
    selection.call(behavior);
    return () => {
      selection.on(".zoom", null);
    };
  }, []);

  const zoomBy = (factor: number) => {
    const svg = svgRef.current;
    const behavior = zoomRef.current;
    if (!svg || !behavior) return;
    select(svg).transition().duration(250).call(behavior.scaleBy, factor);
  };

  const resetZoom = () => {
    const svg = svgRef.current;
    const behavior = zoomRef.current;
    if (!svg || !behavior) return;
    select(svg).transition().duration(300).call(behavior.transform, zoomIdentity);
  };

  return (
    <div className="relative h-full w-full">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${mapData.width} ${mapData.height}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
        role="group"
        aria-label="Map of India with the journey's stops"
      >
        <g ref={layerRef}>
          <g className="map-land">
            {mapData.states.map((state) => {
              const placeIndex = placeStates.get(state.name);
              const status = placeIndex === undefined ? undefined : statuses[placeIndex];
              return (
                <path
                  key={state.name}
                  d={state.d}
                  className={cn(
                    "stroke-land-border transition-colors",
                    status === "done" && "fill-land-done",
                    status === "started" && "fill-land-open",
                    (status === undefined || status === "open") && "fill-land",
                  )}
                  strokeWidth={0.8}
                  strokeLinejoin="round"
                />
              );
            })}
          </g>

          <path
            d={trail}
            fill="none"
            className="stroke-foreground/60"
            strokeWidth={2}
            strokeDasharray="2 7"
            strokeLinecap="round"
          />

          {PLACES.map((place, index) => {
            const point = points[index];
            const status = statuses[index] ?? "open";
            if (!point) return null;
            const isCurrent = index === currentIndex && status !== "done";
            const labelLeft = pins[place.id]?.label === "left";
            const stamp = stampFor(place.id);
            const photo = landmarkPhoto(place.id);
            return (
              <g
                key={place.id}
                transform={`translate(${point.x} ${point.y})`}
                role="button"
                tabIndex={0}
                aria-label={`Level ${index + 1}: ${place.name}${stamp ? `, ${stamp.monument}` : ""}${
                  status === "done" ? " (complete)" : ""
                }`}
                className="group cursor-pointer outline-hidden"
                onClick={() => onSelect(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(index);
                  }
                }}
              >
                {/* Hit area covering the pin and its label */}
                <rect
                  x={labelLeft ? -(24 + place.name.length * CHAR_WIDTH) : -16}
                  y={-16}
                  width={40 + place.name.length * CHAR_WIDTH}
                  height={32}
                  fill="transparent"
                />
                {isCurrent && (
                  <circle
                    r={PIN_RADIUS}
                    className="pin-pulse pointer-events-none fill-primary/40"
                  />
                )}
                <circle
                  r={PIN_RADIUS}
                  className={cn(
                    "stroke-background transition-transform group-hover:scale-110 group-focus-visible:scale-110",
                    status === "done" ? "fill-success" : "fill-primary",
                  )}
                  strokeWidth={2.5}
                />
                <text
                  textAnchor="middle"
                  dy="0.36em"
                  className="pointer-events-none fill-primary-foreground font-display text-[13px]"
                >
                  {status === "done" ? "✓" : index + 1}
                </text>
                <text
                  x={labelLeft ? -19 : 19}
                  dy="0.35em"
                  textAnchor={labelLeft ? "end" : "start"}
                  className="map-label pointer-events-none fill-foreground font-display text-[14px]"
                >
                  {place.name}
                </text>
                {stamp && (
                  <g
                    transform={`translate(${labelLeft ? -19 - 36 : 19} 4)`}
                    className="pointer-events-none origin-center transition-transform group-hover:scale-110"
                  >
                    <title>
                      {stamp.monument}, {stamp.at}
                    </title>
                    {photo ? (
                      <>
                        <clipPath id={`landmark-${place.id}`}>
                          <circle cx={18} cy={18} r={17} />
                        </clipPath>
                        <image
                          href={photo}
                          x={0}
                          y={0}
                          width={36}
                          height={36}
                          clipPath={`url(#landmark-${place.id})`}
                          preserveAspectRatio="xMidYMid slice"
                        />
                        <circle
                          cx={18}
                          cy={18}
                          r={16.5}
                          className={cn(
                            "fill-none stroke-2",
                            status === "done" ? "stroke-success" : "stroke-primary/70",
                          )}
                        />
                      </>
                    ) : (
                      <LandmarkIcon
                        placeId={place.id}
                        className={cn(
                          "size-9",
                          status === "done" ? "text-success" : "text-[#8a3b12]",
                        )}
                      />
                    )}
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-lg border bg-card shadow-md">
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => zoomBy(1.6)}
          className="grid size-10 place-items-center text-foreground hover:bg-accent"
        >
          <Plus className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => zoomBy(1 / 1.6)}
          className="grid size-10 place-items-center border-t text-foreground hover:bg-accent"
        >
          <Minus className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Show whole map"
          onClick={resetZoom}
          className="grid size-10 place-items-center border-t text-foreground hover:bg-accent"
        >
          <Maximize className="size-4" />
        </button>
      </div>
    </div>
  );
}
