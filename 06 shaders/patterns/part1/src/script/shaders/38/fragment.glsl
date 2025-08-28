#define CENTER vec2(0.5)
#define RADIUS 0.35
#define THICKNESS 0.02
#define WAVE_FREQUENCY 30.0
#define WAVE_AMPLITUDE 0.1

varying vec2 vUv;

void main(){
    vec2 wavedUv = vec2(
        vUv.x,
        vUv.y + sin(vUv.x * WAVE_FREQUENCY) * WAVE_AMPLITUDE
    );

    float p1 = abs(distance(wavedUv, CENTER) - RADIUS);
    float strength = 1.0 - step(THICKNESS, p1); // Ensure strength is 0 or 1
    gl_FragColor = vec4(vec3(strength), 1.0);
}