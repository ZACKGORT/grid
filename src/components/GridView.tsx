import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { WorkgridState } from "../state/workgrid";
import { Grid } from "../three/Grid";
import { CONFIG } from "../config";
import Postprocessing from "./Postprocessing";

type Props = { workgridState: WorkgridState };

function ProjectsGridPrimitive({ workgridState }: Props) {
  const { gl, camera, size } = useThree();

  const grid = useMemo(() => {
    return new Grid(gl.domElement as HTMLCanvasElement, camera, {
      cols: CONFIG.cols,
      rows: CONFIG.rows,
      tile: CONFIG.tile,
      gap: CONFIG.gap,
      ambient: CONFIG.ambient,
      dragEase: CONFIG.dragEase,
      velEase: CONFIG.velEase
    });
  }, [gl, camera]);

  useFrame((_, delta) => grid.update(delta));

  useEffect(() => {
    grid.setViewport(size.width, size.height);
  }, [grid, size]);

  // Handle external reset command
  useEffect(() => {
    if (workgridState === WorkgridState.RESET) {
      grid.resetPosition();
    }
  }, [workgridState, grid]);

  return <primitive object={grid} />;
}

export default function GridView({ workgridState }: Props) {
  return (
    <Canvas
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 35, position: [0, 0, CONFIG.zoomOut] }}
      dpr={[1, 1.75]}
    >
      <ambientLight intensity={1} />
      <directionalLight intensity={0.7} position={[2, 3, 4]} />
      <ProjectsGridPrimitive workgridState={workgridState} />
      <Postprocessing workgridState={workgridState} />
    </Canvas>
  );
}
