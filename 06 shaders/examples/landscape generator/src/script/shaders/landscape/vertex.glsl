  uniform float uPositionFrequency;
  uniform float uStrength;
  uniform float uWarpFrequency;
  uniform float uWarpStrength;
  uniform float uTime;

  varying vec3 vPosition;
  varying float vUpDot;

#include ../includes/simplexNoise2D.glsl

float getElevation(vec2 position){


  vec2 warpedPosition = position;
  warpedPosition += uTime * 0.2;
  warpedPosition += simplexNoise2D(warpedPosition * uPositionFrequency * uWarpFrequency) * uWarpStrength;

  float elevation = 0.0;
  elevation += simplexNoise2D(warpedPosition * uPositionFrequency) / 2.0;
  elevation += simplexNoise2D(warpedPosition * uPositionFrequency * 2.0) / 4.0;
  elevation += simplexNoise2D(warpedPosition * uPositionFrequency * 4.0) / 8.0;

  float elevationSign = sign(elevation);
  elevation = pow(abs(elevation), 2.0) * elevationSign;

  elevation *= uStrength;

  return elevation;
}

void main(){
  // neighbors for shading
  float shift = 0.01;
  vec3 positionA = position + vec3(shift, 0.0, 0.0);
  vec3 positionB = position + vec3(0.0, 0.0, -shift);


  float elevation = getElevation(csm_Position.xz);
  csm_Position.y += elevation;
  positionA.y = getElevation(positionA.xz);
  positionB.y = getElevation(positionB.xz);

  // compute normal
  vec3 toA = normalize(positionA - csm_Position);
  vec3 toB = normalize(positionB - csm_Position);
  csm_Normal = cross(toA, toB);

  // send varyings
  vPosition = csm_Position;
  vPosition.xz += uTime * 0.2; // animate the position for fragment shader

  vUpDot = dot(csm_Normal, vec3(0.0, 1.0, 0.0));
}
