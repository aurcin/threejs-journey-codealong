varying vec2 vUv;

uniform float uTime;
uniform vec3 uColor1;
uniform vec3 uColor2;

#include ../includes/perlinClassic3D.glsl

void main(){
    // portal pattern
    vec2 displacedUv = vUv + perlinClassic3D(vec3(vUv * 5.0, uTime * 0.1));
    float strength = perlinClassic3D(vec3(displacedUv * 5.0, uTime * 0.2));

    // outer glow
    float outerGlow = distance(vUv, vec2(0.455, 0.5)) * 5.0 - 1.4;

    strength += outerGlow;
    strength = strength + step(-0.2, strength) * 0.8;

    strength = clamp(strength, 0.0, 1.0);

    vec3 portalcolor = mix(uColor1, uColor2, strength);

    gl_FragColor = vec4(portalcolor, 1.0);
}