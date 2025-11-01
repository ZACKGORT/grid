import { ShaderMaterial, Vector2 } from "three";
import gsap from "gsap";

export class DistortionShader extends ShaderMaterial {
  private distortionIntensity = 0;

  constructor() {
    super({
      name: "DistortionShader",
      uniforms: {
        tDiffuse: { value: null },
        distortion: { value: new Vector2(0, 0) },
        vignetteOffset: { value: 0.58 },
        vignetteDarkness: { value: 0.98 }
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main(){
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D tDiffuse;
        uniform vec2 distortion;
        uniform float vignetteOffset;
        uniform float vignetteDarkness;
        varying vec2 vUv;

        vec2 getShiftedUv(vec2 uv) { return 2.0 * (uv - 0.5); }
        vec2 getUnshiftedUv(vec2 suv) { return suv * 0.5 + 0.5; }

        void main(){
          vec2 suv = getShiftedUv(vUv);
          float d = length(suv);
          suv *= (0.88 + distortion * dot(suv, suv));       // lens distortion
          vec2 uv2 = getUnshiftedUv(suv);

          float vig = smoothstep(0.8, vignetteOffset * 0.799, (vignetteDarkness + vignetteOffset) * d);

          vec3 col = texture2D(tDiffuse, uv2).rgb * vig;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.update();
  }

  update() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ratio = Math.min(w, h) / Math.max(w, h);
    (this.uniforms["distortion"] as any).value.set(
      this.distortionIntensity * ratio,
      this.distortionIntensity * ratio
    );
  }

  setDistortion(value: number) {
    gsap.to(this, {
      distortionIntensity: value,
      duration: 1,
      ease: "power2.out",
      onUpdate: () => this.update()
    });
  }
}
