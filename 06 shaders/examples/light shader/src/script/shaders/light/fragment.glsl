uniform vec3 uColor;

varying vec3 vNormal;
varying vec3 vPosition;

#include ../includes/ambientLight.glsl
#include ../includes/directionalLight.glsl
#include ../includes/pointLight.glsl

void main(){
    vec3 viewDirection = normalize(vPosition - cameraPosition);
    vec3 normal = normalize(vNormal);

    vec3 color = uColor;
    vec3 light = vec3(0.0); // start with the black light and add other lights to it

    vec3 ambient = ambientLight(vec3(1.0, 1.0, 1.0), 0.03);

    vec3 directional = directionalLight(vec3(0.1, 0.1, 1.0), 1.0, normal, vec3(0.0, 2.5, 0.0), viewDirection, 20.0);

    vec3 point1 = pointLight(vec3(1.0, 0.1, 0.1), 1.0, normal, vec3(0, 3.0, 0.0), viewDirection, 20.0, vPosition, 0.25);
    vec3 point2 = pointLight(vec3(0.1, 1.0, 0.1), 1.0, normal, vec3(2.0, 3.0, 0.0), viewDirection, 20.0, vPosition, 0.25);

    light += ambient; 
    light += directional; 
    light += point1;
    light += point2;
    color *= light; // ta add light to color we multiply it

    gl_FragColor = vec4(color, 1.0);

    #include <tonemapping_fragment> 
    #include <colorspace_fragment>
}