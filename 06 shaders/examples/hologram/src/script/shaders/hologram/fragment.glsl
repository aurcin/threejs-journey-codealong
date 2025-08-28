uniform float uTime;
uniform vec3 uColor;

varying vec3 vPosition;
varying vec3 vNormal;

void main(){
    vec3 normal = normalize(vNormal);
    if(!gl_FrontFacing){
        normal = -normal; // flip the normal for front facing
    }

    // stripes
    float animatedPositionY = vPosition.y - uTime * 0.02;
    float stripes = mod(animatedPositionY * 20.0, 1.0);
    stripes = pow(stripes, 3.0); //  sharpness of the stripes

    // Fresnel
    vec3 viewDirection = normalize(vPosition - cameraPosition);
    float fresnel = dot(normal, viewDirection) + 1.0;
    fresnel = pow(fresnel, 2.0); // strength of the fresnel effect

    // Falloff
    float falloff = smoothstep(0.8, 0.0, fresnel);

    // Holographic
    float holograph = stripes * fresnel;
    holograph += fresnel * 1.25; //intensity of the holographic effect
    holograph *= falloff; // fade out the effect


    gl_FragColor = vec4(uColor, holograph);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}