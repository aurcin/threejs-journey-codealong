varying vec2 vUv;

void main(){
    float strength = floor(vUv.x * 10.0) / 10.0; // create a gradient with 10 shades
    gl_FragColor = vec4(vec3(strength), 1.0);
}