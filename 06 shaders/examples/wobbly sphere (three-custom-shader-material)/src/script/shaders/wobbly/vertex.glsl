attribute vec4 tangent;

uniform float uTime;
uniform float uPositionFrequency;
uniform float uTimeFrequency;
uniform float uStrength;

uniform float uWarpPositionFrequency;
uniform float uWarpTimeFrequency;
uniform float uWarpStrength;

varying float vWobble;

#include ../includes/simplexNoise4D.glsl

float getWobble(vec3 position){
    vec3 warpedPosition = position;
    warpedPosition += simplexNoise4D(vec4(position * uWarpPositionFrequency, uTime * uWarpTimeFrequency)) * uWarpStrength;

    return simplexNoise4D(vec4(warpedPosition * uPositionFrequency, uTime * uTimeFrequency)) * uStrength;
}

void main(){
    vec3 biTangent = cross(normal, tangent.xyz);

    // neighbour positions
    float shift = 0.01;
    vec3 neighboruA = csm_Position + tangent.xyz * shift;
    vec3 neighboruB = csm_Position + biTangent * shift;

    // wobble
    float wobble = getWobble(csm_Position);
    csm_Position += wobble * normal;
    neighboruA += getWobble(neighboruA) * normal;
    neighboruB += getWobble(neighboruB) * normal;

    // compute normal
    vec3 toA = normalize(neighboruA - csm_Position);
    vec3 toB = normalize(neighboruB - csm_Position);
    csm_Normal = cross(toA, toB);

    // varyings
    vWobble = wobble / uStrength;
}