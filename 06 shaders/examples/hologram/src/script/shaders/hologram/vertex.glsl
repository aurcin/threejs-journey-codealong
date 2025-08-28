uniform float uTime;

varying vec3 vPosition;
varying vec3 vNormal;

#include ../includes/random2D.glsl

void main(){
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);

    // glitch effect
    float glitchTime = uTime - modelPosition.y;
    float glitchStrength = sin(glitchTime) + sin(glitchTime * 3.45) + sin(glitchTime * 8.76);
    glitchStrength *= 0.33;
    glitchStrength = smoothstep(0.3, 1.0, glitchStrength);
    glitchStrength *= 0.25;
    float positionOffsetX = random2D(modelPosition.xz + uTime) - 0.5;
    float positionOffsetZ = random2D(modelPosition.zx + uTime) - 0.5;
    modelPosition.x += positionOffsetX * glitchStrength;
    modelPosition.z += positionOffsetZ * glitchStrength;

    vec4 viewPosition = viewMatrix * modelPosition;

    vec4 projectionPosition = projectionMatrix * viewPosition;

    gl_Position = projectionPosition;

    // Pass the model position to the fragment shader
    vPosition = modelPosition.xyz;

    vec4 normalModel = modelMatrix * vec4(normal, 0.0); // 1.0 means all rotation, position and scale will be applied, 0.0 means only rotation and scale
    vNormal = normalModel.xyz;
}
