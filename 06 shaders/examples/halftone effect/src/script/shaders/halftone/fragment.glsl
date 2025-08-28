uniform vec3 uColor;
uniform vec3 uShadowColor;
uniform vec3 uLightColor;
uniform vec2 uResolution;
uniform float uShadowRepetition;
uniform float uLightRepetition;

varying vec3 vNormal;
varying vec3 vPosition;

#include ../includes/ambientLight.glsl;
#include ../includes/directionalLight.glsl;

vec3 halftone(vec2 initialUV, vec3 color, float repetitions, vec3 direction, float low, float high, vec3 pointColor, vec3 normal) {
    // halftone
    vec2 uv = initialUV;
    uv *= repetitions;
    uv = mod(uv, 1.0);

    float intensity = dot(normal, direction);
    intensity = smoothstep(low, high, intensity);

    float point = distance(uv, vec2(0.5));
    point = 1.0 - step(0.5 * intensity, point);

    color = mix(color, pointColor, point);

    return color;
}

void main(){
    vec3 viewDirection = normalize(vPosition - cameraPosition);
    vec3 normal = normalize(vNormal);
    vec3 color = uColor;
    vec3 shadowColor = uShadowColor;
    vec3 lightColor = uLightColor;

    // lights
    vec3 light = vec3(0.0);
    vec3 ambient = ambientLight(vec3(1.0), 1.0);
    vec3 directional = directionalLight(vec3(1.0), 1.0, normal, vec3(1.0, 1.0, 0.0), viewDirection, 1.0);

    light += ambient;
    light += directional;

    color *= light;
    shadowColor *= light;

    // we might have different aspect ratio, like x = 3, y = 4, 
    // so we divide only of one axis both xy, thsi way we always got square regardless of aspect ratio
    // we divide by y because in three js camera field of view is vertical, so y is the height
    // instead of  vec2 uv = gl_FragCoord.xy / uResolution; 
    vec2 uv = gl_FragCoord.xy / uResolution.y; 

    color = halftone(uv, color, uShadowRepetition, vec3(0.0, -1.0, 0.0), -0.8, 1.5, shadowColor, normal);
    color = halftone(uv, color, uLightRepetition, vec3(1.0, 1.0, 0.0), 0.5, 1.5, lightColor, normal);

   //vec3 halftone(vec2 initialUV, vec3 color, float repetitions, vec3 direction, float low, float high, vec3 pointColor, vec4 normal) {

    gl_FragColor = vec4(color, 1.0);
    // gl_FragColor = vec4(uv, 1.0, 1.0);
    // gl_FragColor = vec4(vec3(point), 1.0);
    #include <tonemapping_fragment> 
    #include <colorspace_fragment>
}