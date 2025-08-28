uniform float uTime;
uniform float uSize;

attribute float aScale;
attribute vec3 aRandomness;

varying vec3 vColor;

void main(){
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);

    // spin
    float angle = atan(modelPosition.x, modelPosition.z);
    float distanceToCenter = length(modelPosition.xz);
    float angleOffset = (1.0 / distanceToCenter) * (uTime + 100.0) * 0.2;
    angle += angleOffset;
    modelPosition.x = cos(angle) * distanceToCenter;
    modelPosition.z = sin(angle) * distanceToCenter;

    // add randomness
    modelPosition.xyz += aRandomness;

    vec4 viewPosition = viewMatrix * modelPosition;

    vec4 projectionPosition = projectionMatrix * viewPosition;

    gl_Position = projectionPosition;
    gl_PointSize = uSize * aScale; // not all gpus suport default particle size, so we set it manually
    gl_PointSize *= (1.0 / - viewPosition.z); // size attenuation based on distance

    vColor = color; // pass color attribute to fragment shader (standard shader imports color so we don't need declare variable in vertex shader,  vertexColors: true in material is enough)
}
