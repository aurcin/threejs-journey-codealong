#define CENTER vec2(0.5)
#define RADIUS 0.3

varying vec2 vUv;

void main(){
    float lengthX = distance(vUv, CENTER);
    float strength = step(RADIUS, lengthX);
    gl_FragColor = vec4(vec3(strength), 1.0);
}