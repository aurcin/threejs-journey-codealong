import { BlendFunction, Effect } from 'postprocessing';
import { Uniform, WebGLRenderer, WebGLRenderTarget } from 'three';
import type { EffectProps } from '@/custom-effect/Effect';

const fragmentShader = /* glsl */ `
  uniform float frequency;
  uniform float amplitude;
  uniform float offset;

  void mainUv(inout vec2 uv) {
    uv.y += sin(uv.x * frequency + offset) * amplitude;
  }

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    outputColor = vec4(0.8, 1.0, 0.5, inputColor.a);
  }
`;

class DrunkEffect extends Effect {
  constructor(props: EffectProps) {
    super('DrunkEffect', fragmentShader, {
      blendFunction: props.blendFunction || BlendFunction.DARKEN,
      uniforms: new Map([
        ['frequency', new Uniform(props.frequency)],
        ['amplitude', new Uniform(props.amplitude)],
        ['offset', new Uniform(0)],
      ]),
    });
  }

  // built in function that calls every render
  update(
    _renderer: WebGLRenderer,
    _inputBuffer: WebGLRenderTarget,
    deltaTime: number
  ): void {
    this.uniforms.get('offset')!.value += deltaTime;
  }
}

export default DrunkEffect;
