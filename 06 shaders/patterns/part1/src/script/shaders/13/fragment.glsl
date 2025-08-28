varying vec2 vUv;

void main(){
    float strengthX = mod(vUv.x * 10.0, 1.0);
    strengthX = step(0.4, strengthX);
    float strengthY = mod(vUv.y * 10.0, 1.0);
    strengthY = step(0.8, strengthY);
    gl_FragColor = vec4(vec3(strengthX * strengthY), 1.0);
}