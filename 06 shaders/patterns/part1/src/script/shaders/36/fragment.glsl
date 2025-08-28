#define CENTER vec2(0.5)
#define RADIUS 0.3
#define THICKNESS 0.03

varying vec2 vUv;

void main(){
    float p1 = abs(distance(vUv, CENTER) - RADIUS);
    float strength = step(THICKNESS, p1); // Ensure strength is 0 or 1
    gl_FragColor = vec4(vec3(strength), 1.0);
}