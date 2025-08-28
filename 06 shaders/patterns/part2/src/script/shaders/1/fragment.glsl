varying vec2 vUv;

void main(){
    float angle = atan(vUv.x, vUv.y);

    gl_FragColor = vec4(vec3(angle), 1.0);
}