#define CENTER vec2(0.5)
#define RADIUS 0.25

varying vec2 vUv;

void main(){
    float p1 = abs(distance(vUv, CENTER) - RADIUS);
    gl_FragColor = vec4(vec3(p1), 1.0);
}