import { useThree, useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { DistortionShader } from "../three/DistortionShader";
import { WorkgridState } from "../state/workgrid";
import { CONFIG } from "../config";

export default function Postprocessing({ workgridState }: { workgridState: WorkgridState }) {
  const { gl, scene, camera, size } = useThree();

  const { effectComposer, distortionShader } = useMemo(() => {
    const renderPass = new RenderPass(scene, camera);
    const distortionShader = new DistortionShader();
    const distortionPass = new ShaderPass(distortionShader);
    const outputPass = new OutputPass();

    const effectComposer = new EffectComposer(gl);
    effectComposer.addPass(renderPass);
    effectComposer.addPass(distortionPass);
    effectComposer.addPass(outputPass);

    return { effectComposer, distortionShader };
  }, [gl, scene, camera]);

  useEffect(() => {
    effectComposer.setSize(size.width, size.height);
    distortionShader.update();
  }, [effectComposer, distortionShader, size]);

  useEffect(() => {
    if (workgridState === WorkgridState.INTRO) {
      distortionShader.setDistortion(CONFIG.distortion.flat);
    } else {
      distortionShader.setDistortion(CONFIG.distortion.curved);
    }
  }, [workgridState, distortionShader]);

  useFrame(() => { effectComposer.render(); }, 1);

  return null;
}
