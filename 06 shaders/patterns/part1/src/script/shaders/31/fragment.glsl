varying vec2 vUv;

void main(){
    float stretchX = 0.1; // how much to stretch the light. the smaller the value, the more stretched it is
    float offsetX = 0.5 - stretchX / 2.0;

    float stretchY = 0.9; // how much to stretch the light. the smaller the value, the more stretched it is
    float offsetY = 0.5 - stretchY / 2.0;


    vec2 light = vec2(vUv.x * stretchX + offsetX, vUv.y * stretchY + offsetY);

    float strength = 0.02 / distance(light, vec2(0.5));
    gl_FragColor = vec4(vec3(strength), 1.0);
}