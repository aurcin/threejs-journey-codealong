#define STRENGTH_FACTOR 0.05

void main(){
    vec2 uv = gl_PointCoord;
    float distanceToCenter = distance(uv, vec2(0.5));
    float strength = STRENGTH_FACTOR / distanceToCenter - STRENGTH_FACTOR * 2.0;

    gl_FragColor = vec4(1.0, 1.0, 1.0, strength);
}