#define stretchX 0.1
#define stretchY 0.5 

varying vec2 vUv;

void main(){
    float offsetX = 0.5 - stretchX / 2.0;
    float offsetY = 0.5 - stretchY / 2.0;


    vec2 lightX = vec2(vUv.x * stretchX + offsetX, vUv.y * stretchY + offsetY);
    vec2 lightY = vec2(vUv.y * stretchX + offsetX, vUv.x * stretchY + offsetY);
    
    float strengthX = 0.02 / distance(lightX, vec2(0.5));
    float strengthY = 0.02 / distance(lightY, vec2(0.5));
    gl_FragColor = vec4(vec3(strengthX * strengthY), 1.0);
}