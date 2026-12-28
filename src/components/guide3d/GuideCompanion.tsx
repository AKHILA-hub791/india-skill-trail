import { useEffect, useRef, useState } from "react";
import { EyeOff, Lightbulb } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import {
  animateFighter,
  makeFighterModel,
  type FighterModel,
} from "@/components/fighting3d/fighter-model";

/**
 * Your guide — a little 3D character who stands in the corner of the trail
 * all the time (until you hide them). Click them to open the tour; hide them
 * with the eye button and bring them back from the small button that stays.
 */

export const GUIDE_HIDDEN_KEY = "bharat-quest-guide-hidden";

type GuideApi = {
  wave: () => void;
  dispose: () => void;
};

function buildGuide(canvas: HTMLCanvasElement): GuideApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearAlpha(0);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 1.75, 4.6);
  camera.lookAt(0, 1.2, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b4a30, 1.4));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.2);
  sun.position.set(2, 4, 3);
  scene.add(sun);

  // A warm disc to stand on
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 32),
    new THREE.MeshBasicMaterial({ color: 0xf2c14e, transparent: true, opacity: 0.55 }),
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.01;
  scene.add(disc);

  // The guide: a person in a green kurta with a turban and a lantern
  const guide: FighterModel = makeFighterModel(0x2f6b3a);
  guide.root.rotation.y = -Math.PI / 2;
  scene.add(guide.root);

  const turban = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 20, 14),
    new THREE.MeshStandardMaterial({ color: 0xe07a2c, roughness: 0.8 }),
  );
  turban.scale.set(1, 0.7, 1.05);
  turban.position.y = 0.14;
  guide.head.add(turban);

  // A lantern hanging from the left hand
  const lantern = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.3, 6),
    new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 0.7 }),
  );
  handle.position.y = -0.12;
  lantern.add(handle);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.2, 0.16),
    new THREE.MeshBasicMaterial({ color: 0xffd98a }),
  );
  glass.position.y = -0.35;
  lantern.add(glass);

  const glow = new THREE.PointLight(0xffd18a, 1.4, 3);
  glow.position.y = -0.35;
  lantern.add(glow);

  lantern.position.set(0, -0.34, 0);
  guide.elbowL.add(lantern);

  let waveUntil = 0;

  function resize() {
    const parent = canvas.parentElement;
    const width = parent?.clientWidth ?? 0;
    const height = parent?.clientHeight ?? 0;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();
  const observer = new ResizeObserver(resize);
  if (canvas.parentElement) observer.observe(canvas.parentElement);

  const clock = new THREE.Clock();
  let frame = 0;

  function render() {
    frame = requestAnimationFrame(render);
    clock.getDelta();
    const time = clock.elapsedTime;

    animateFighter(guide, {
      action: "idle",
      actionLeft: 0,
      actionTime: 0.4,
      walkPhase: time * 1.5,
      time,
    });

    // A little life: the head turns, the lantern swings
    guide.head.rotation.y = Math.sin(time * 0.7) * 0.3;
    lantern.rotation.z = Math.sin(time * 1.6) * 0.18;

    if (time < waveUntil) {
      guide.armR.rotation.z = 2.3 + Math.sin(time * 14) * 0.45;
    }

    renderer.render(scene, camera);
  }
  render();

  return {
    wave() {
      waveUntil = clock.elapsedTime + 1.2;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else material?.dispose?.();
      });
      renderer.dispose();
    },
  };
}

type Props = {
  /** Opens the tour (the guide's own button). */
  onOpenTour: () => void;
};

export function GuideCompanion({ onOpenTour }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apiRef = useRef<GuideApi | null>(null);
  const [hidden, setHidden] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setHidden(window.localStorage.getItem(GUIDE_HIDDEN_KEY) === "1");
    } catch {
      // Storage may be off; the guide simply starts visible.
    }
  }, []);

  useEffect(() => {
    if (hidden) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let api: GuideApi;
    try {
      api = buildGuide(canvas);
    } catch {
      return;
    }
    apiRef.current = api;
    setReady(true);

    return () => {
      api.dispose();
      apiRef.current = null;
      setReady(false);
    };
  }, [hidden]);

  function hide(show: boolean) {
    setHidden(show);
    try {
      window.localStorage.setItem(GUIDE_HIDDEN_KEY, show ? "1" : "0");
    } catch {
      // Nothing to do: the choice lasts for this visit only.
    }
  }

  if (hidden) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="fixed bottom-24 left-4 z-20 shadow-lg lg:bottom-6 lg:left-72"
        onClick={() => hide(false)}
      >
        <Lightbulb className="size-4" />
        Show guide
      </Button>
    );
  }

  return (
    <div className="fixed bottom-24 left-4 z-20 lg:bottom-6 lg:left-72">
      <div className="relative w-36 rounded-2xl border bg-card/95 p-2 shadow-lg">
        <button
          type="button"
          aria-label="Hide the guide"
          title="Hide the guide"
          className="absolute right-1 top-1 grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
          onClick={() => hide(true)}
        >
          <EyeOff className="size-3.5" />
        </button>

        <button
          type="button"
          aria-label="Ask the guide for the tour"
          className="block w-full cursor-pointer"
          onClick={() => {
            apiRef.current?.wave();
            onOpenTour();
          }}
        >
          <div className="h-36 w-full">
            <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
          </div>
          <p className="mt-1 text-center text-xs font-semibold">Your guide</p>
          <p className="text-center text-[11px] text-muted-foreground">
            {ready ? "Tap me for the tour" : "…"}
          </p>
        </button>
      </div>
    </div>
  );
}
