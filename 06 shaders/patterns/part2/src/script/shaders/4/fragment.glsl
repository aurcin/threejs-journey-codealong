#define OFFSET 0.5
#define Math_PI 3.14159265358979323846
#define FRECUENCY 20.0

varying vec2 vUv;

void main(){
    float angle = atan(vUv.x - OFFSET, vUv.y - OFFSET);

    float strength = angle / (Math_PI * 2.0);
    strength += 0.5;
    strength *= FRECUENCY;
    strength = mod(strength, 1.0);

    gl_FragColor = vec4(vec3(strength), 1.0);
}