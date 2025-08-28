uniform float uTime;

uniform float uBigWaveElevation;
uniform float uBigWaveSpeed;
uniform vec2 uBigWaveFrequency;

uniform float uSmallWaveElevation;
uniform float uSmallWaveFrequency;
uniform float uSmallWaveSpeed;
uniform float uSmallWaveIterations;

varying float vElevation;
varying vec3 vNormal;
varying vec3 vPosition;

#include ../includes/perlinClassic3D.glsl

float waveElevation(vec3 position) {
    float elevationX = sin(position.x  * uBigWaveFrequency.x + uTime * uBigWaveSpeed);
    float elevationZ = sin(position.z * uBigWaveFrequency.y + uTime * uBigWaveSpeed);

    float elevation = (elevationX + elevationZ) * uBigWaveElevation;
    for(float i = 1.0; i <= uSmallWaveIterations; i+= 1.0){
        float smallNoise = perlinClassic3D(vec3(position.xz * uSmallWaveFrequency * i, uTime * uSmallWaveSpeed)) * uSmallWaveElevation / i;
        elevation -= abs(smallNoise);
    }

    return elevation;
}

void main(){
    // Base position
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);

    float shift = 0.01;
    vec3 modelPositionA = modelPosition.xyz + vec3(shift, 0.0, 0.0); // or modelPosition.x += shift;
    vec3 modelPositionB = modelPosition.xyz + vec3(0.0, 0.0, -shift); // or modelPosition.z += shift;

    // elevation
    float elevation = waveElevation(modelPosition.xyz);
    modelPosition.y += elevation;
    modelPositionA.y += waveElevation(modelPositionA);
    modelPositionB.y += waveElevation(modelPositionB);

    // Normals
    vec3 toA = normalize(modelPositionA - modelPosition.xyz);
    vec3 toB = normalize(modelPositionB - modelPosition.xyz);
    vec3 computedNormal = normalize(cross(toA, toB));

    // final position
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectionPosition = projectionMatrix * viewPosition;
    gl_Position = projectionPosition;

    // Pass the elevation to the fragment shader
    vElevation = elevation;
    vNormal = computedNormal;
    vPosition = modelPosition.xyz;
}