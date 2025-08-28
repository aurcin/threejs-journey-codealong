#define PIVOT vec2(0.5, 0.5)
#define RADIUS 0.5
#define BLACK_COLOR vec3(0.0, 0.0, 0.0)

varying vec3 vColor;

void main(){
    // particles don't have uv, but we can use gl_PointCoord instead
    float strength = distance(gl_PointCoord, PIVOT);
    // strength = step(RADIUS, strength);
    // strength = 1.0 - strength; // invert the circle

    // strength *= 2.0;
    // strength = 1.0 - strength;

    strength = 1.0 - strength;
    strength = pow(strength, 10.0);

    // vec3 mixedColor = mix(BLACK_COLOR, vColor, strength);
    // gl_FragColor = vec4(mixedColor, 1.0);

    gl_FragColor = vec4(vColor, strength); // a better way, instead mixing it with a black ,we use strengtrh as alpha (works only if material has transparency)
}