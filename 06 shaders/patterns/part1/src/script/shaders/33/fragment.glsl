#define M_PI 3.14159265358979323846
#define stretchX 0.1
#define stretchY 0.5 

varying vec2 vUv;

vec2 rotate(vec2 uv, float angle, vec2 center) {
    return vec2(
        cos(angle) * (uv.x - center.x) + sin(angle) * (uv.y - center.y) + center.x,
        cos(angle) * (uv.y - center.y) - sin(angle) * (uv.x - center.x) + center.y
    );
}

void main(){
    float offsetX = 0.5 - stretchX / 2.0;
    float offsetY = 0.5 - stretchY / 2.0;

    float angle = 2.0 * M_PI / 8.0; // rotate by 45 degrees
    vec2 pivot = vec2(0.5, 0.5); // pivot point for rotation
    vec2 vUvRotated = rotate(vUv, angle, pivot); 


    vec2 lightX = vec2(vUvRotated.x * stretchX + offsetX, vUvRotated.y * stretchY + offsetY);
    vec2 lightY = vec2(vUvRotated.y * stretchX + offsetX, vUvRotated.x * stretchY + offsetY);
    
    float strengthX = 0.02 / distance(lightX, vec2(0.5));
    float strengthY = 0.02 / distance(lightY, vec2(0.5));
    gl_FragColor = vec4(vec3(strengthX * strengthY), 1.0);
}