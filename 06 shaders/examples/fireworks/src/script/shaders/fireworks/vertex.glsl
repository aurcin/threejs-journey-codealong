uniform float uSize;
uniform vec2 uResolution;
uniform float uProgress;

attribute float aSize;
attribute float aTimeMultiplier;

#include ../includes/remap.glsl

void main(){
    vec3 newPosition = position; // since we cant modify position attribute, we create a new variable
    float progress = uProgress * aTimeMultiplier; // apply a random time multiplier to progress

    // exploding effect
    float explodingProgress = remap(progress, 0.0, 0.1, 0.0, 1.0);
    explodingProgress = clamp(explodingProgress, 0.0, 1.0);
    explodingProgress = 1.0 - pow(1.0 - explodingProgress, 3.0); 
    newPosition *= explodingProgress;

    // falling effect
    float fallingProgress = remap(progress, 0.1, 1.0, 0.0, 1.0);
    fallingProgress = clamp(fallingProgress, 0.0, 1.0);
    fallingProgress = 1.0 - pow(1.0 - fallingProgress, 3.0); 
    newPosition.y -= fallingProgress * 0.2;

    // scaling
    float sizeOpenProgress = remap(progress, 0.0, 0.125, 0.0, 1.0);
    float sizeCloseProgress = remap(progress, 0.125, 1.0, 1.0, 0.0);
    float sizeProgress = min(sizeOpenProgress, sizeCloseProgress);
    sizeProgress = clamp(sizeProgress, 0.0, 1.0);

    // twinkling
    float twinkleProgress = remap(progress, 0.2, 0.8, 0.0, 1.0);
    twinkleProgress = clamp(twinkleProgress, 0.0, 1.0);
    float sizeTwinkling = sin(progress * 30.0) * 0.5 + 0.5;
    sizeTwinkling = 1.0 - sizeTwinkling * twinkleProgress;

    // final position
    vec4 modelPosition = modelMatrix * vec4(newPosition, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectionPosition = projectionMatrix * viewPosition;
    gl_Position = projectionPosition;

    // final size
    gl_PointSize = uSize * uResolution.y * aSize * sizeProgress * sizeTwinkling;
    gl_PointSize *= (1.0 / -viewPosition.z); // to simulate perspective
    if(gl_PointSize < 1.0) { // to move particles smaller than 1px away (windows problem solution)
        gl_Position = vec4(9999.9);
    }

}
