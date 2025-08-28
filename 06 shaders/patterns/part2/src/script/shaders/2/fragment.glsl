#define OFFSET 0.5

varying vec2 vUv;

void main(){
    float angle = atan(vUv.x - OFFSET, vUv.y - OFFSET);

    gl_FragColor = vec4(vec3(angle), 1.0);
}