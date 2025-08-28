varying vec2 vUv;

void main(){
    // pattern 24 shades both sides
    float strength = floor(vUv.x * 10.0) / 10.0 * floor(vUv.y * 10.0) / 10.0; // create a gradient with 10 shades
    gl_FragColor = vec4(vec3(strength), 1.0);
}