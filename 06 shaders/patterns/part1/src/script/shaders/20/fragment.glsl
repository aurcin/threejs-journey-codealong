varying vec2 vUv;

void main(){
    // step(0.33, vUv.x) returns 1 when vUv.x >= 0.33, otherwise 0
    // step(vUv.x, 0.66) returns 1 when vUv.x <= 0.66, otherwise 0
    float strengthY = step(vUv.x, 0.33) + step(0.66, vUv.x);
    float strengthX = step(vUv.y, 0.33) + step(0.66, vUv.y);
    gl_FragColor = vec4(vec3(strengthX + strengthY), 1.0);
}