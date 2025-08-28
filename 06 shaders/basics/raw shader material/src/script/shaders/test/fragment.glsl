precision mediump float; // highp, lowp, mediump

uniform vec3 uColor; // uniform variable to receive color from main.ts
uniform sampler2D uTexture; // uniform variable to receive texture from main.ts

varying vec2 vUv; // varying variable to receive data from vertex shader
varying float vElevation; // varying variable to receive elevation data from vertex shader

void main() {
    vec4 textureColor = texture2D(uTexture, vUv); 
    textureColor.rgb *= vElevation * 2.0 + 0.8;
    // gl_FragColor = vec4(uColor, 1);
    gl_FragColor = textureColor;
}