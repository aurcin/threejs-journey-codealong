import { forwardRef, type Ref } from 'react';

import DrunkEffect from '@/custom-effect/postprocessing';
import type { BlendFunction } from 'postprocessing';

export interface EffectProps {
  frequency: number;
  amplitude: number;
  blendFunction?: BlendFunction;
}

function Effect(props: EffectProps, ref: Ref<DrunkEffect>) {
  const effect = new DrunkEffect(props);

  return <primitive ref={ref} object={effect} />;
}

export default forwardRef(Effect);
