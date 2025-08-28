uniform float uTime;

uniform sampler2D uPerlinTexture;

varying vec2 vUv;

void main(){
    // scale and animate
    vec2 smokeUv = vUv;
    smokeUv.x *= 0.5; 
    smokeUv.y *= 0.3; 
    smokeUv.y -= uTime * 0.03; 

    // ----------- smoke -----------------------
    float smoke = texture(uPerlinTexture, smokeUv).r;
    smoke = smoothstep(0.4, 0.9, smoke); // instead from 0 to 1 we remap smoke to be from 0.4 to 1.0 and "S" curved

    // fade the smoke sides
    // smoke = 1.0; // to isolate earlier step and focus on fading
    smoke *= smoothstep(0.0, 0.1, vUv.x); 
    smoke *= smoothstep(1.0, 0.9, vUv.x);

    smoke *= smoothstep(0.0, 0.1, vUv.y); 
    smoke *= smoothstep(1.0, 0.4, vUv.y);


    gl_FragColor = vec4(0.6, 0.3, 0.2,  smoke);
    // gl_FragColor = vec4(1.0, 1.0, 1.0,  1.0); // to isolate smoke anf focus on twisting
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}