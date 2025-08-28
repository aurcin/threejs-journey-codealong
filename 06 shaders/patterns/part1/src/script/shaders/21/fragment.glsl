varying vec2 vUv;

void main(){
    float strengthY = step(vUv.x, 0.05) + step(0.95, vUv.x);
    float strengthX = step(vUv.y, 0.05) + step(0.95, vUv.y);
    gl_FragColor = vec4(vec3(strengthX + strengthY), 1.0);
}