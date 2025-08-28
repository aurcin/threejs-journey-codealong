uniform vec3 uWaterDepthColor;
uniform vec3 uWaterSurfaceColor;
uniform vec3 uSandColor;
uniform vec3 uGrassColor;
uniform vec3 uSnowColor;
uniform vec3 uRockColor;

varying vec3 vPosition;
varying float vUpDot;

#include ../includes/simplexNoise2D.glsl

void main(){
    vec3 color = vec3(1.0);

    // water
    float surfaceWaterMix = smoothstep(-1.0, -0.1, vPosition.y); // from -1 to -0.1 we got 0 and -0.1 up goes to 1
    color = mix(uWaterDepthColor, uWaterSurfaceColor, surfaceWaterMix);

    // sand
    float sandMix = step(-0.1, vPosition.y); // from -0.1 up we got 1 // step to make hard edge
    color = mix(color, uSandColor, sandMix);

    // grass
    float grassMix = step(- 0.06, vPosition.y); // from 0 to 0.5 we got 0 and 0.5 up goes to 1
    color = mix(color, uGrassColor, grassMix);

    // rock
    float rockMix = vUpDot;
    rockMix = 1.0 - step(0.8, rockMix);
    rockMix *= step(-0.06, vPosition.y); // remove rock from water areas
    color = mix( color, uRockColor, rockMix);

    // snow
    float snowThreshold = 0.45; 
    snowThreshold += simplexNoise2D(vPosition.xz * 15.0)* 0.1;
    float snowMix = step(snowThreshold, vPosition.y); // from snowThreshold up we got 1
    color = mix(color, uSnowColor, snowMix);

    csm_DiffuseColor = vec4(color, 1.0);
}