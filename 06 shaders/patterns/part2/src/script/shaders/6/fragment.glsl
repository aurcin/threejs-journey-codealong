#define OFFSET 0.5
#define Math_PI 3.14159265358979323846
#define FRECUENCY 100.0
#define CENTER vec2(0.5)
#define RADIUS 0.35
#define THICKNESS 0.02
#define WAVE_AMPLITUDE 0.05

varying vec2 vUv;

void main(){
    float angle = atan(vUv.x - OFFSET, vUv.y - OFFSET);
    angle /= (Math_PI * 2.0);
    angle += 0.5;
    float sinusoid = sin(angle * FRECUENCY);

    float radius = RADIUS + sinusoid * WAVE_AMPLITUDE;
    float circle = abs(distance(vUv, CENTER) - radius);
    float strength = 1.0 - step(THICKNESS, circle); 


    gl_FragColor = vec4(vec3(strength), 1.0);
}