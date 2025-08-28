varying vec2 vUv;

vec3 blackOrWhite(float value){
    if (value < 0.5) {
        return vec3(0.0); 
    }

    return vec3(1.0);
}

void main(){
    // using if
    // float strength = mod(vUv.y * 10.0, 1.0);
    // gl_FragColor = vec4(blackOrWhite(strength), 1.0);

    // without "if"
    // avoid if in shaders, bad for performance
    float strength = mod(vUv.y * 10.0, 1.0);
    strength = step(0.5, strength); // convert to 0 or 1
    gl_FragColor = vec4(vec3(strength), 1.0);
}