uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform mat4 modelMatrix;

// uniform values that we pass trough material in main.ts
uniform vec2 uFrequency;
uniform float uTime;

attribute vec3 position;
attribute vec2 uv; // we get uv attribute and pass it to fragment shader trough varying

varying vec2 vUv; // varying variable to pass data to fragment shader
varying float vElevation; // varying variable to pass elevation data to fragment shader

void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);

    float elevation = sin(modelPosition.x * uFrequency.x - uTime) * 0.1;
    elevation += sin(modelPosition.y * uFrequency.y - uTime) * 0.1;
    modelPosition.z += elevation;

    vec4 viewPosition = viewMatrix * modelPosition;

    vec4 projectionPosition = projectionMatrix * viewPosition;

 

    gl_Position = projectionPosition;

    vUv = uv; //pass uv to fragment shader
    vElevation = elevation; //pass elevation to fragment shader
} 


