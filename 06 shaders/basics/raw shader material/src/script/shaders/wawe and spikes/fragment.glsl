precision mediump float; // highp, lowp, mediump

varying float vRandom; // varying variable to receive data from vertex shader

void main() {
    gl_FragColor = vec4(0.7, vRandom, 1.0, 1);
}