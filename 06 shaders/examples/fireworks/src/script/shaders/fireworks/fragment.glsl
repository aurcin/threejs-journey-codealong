uniform sampler2D uTexture;
uniform vec3 uColor;


void main(){
    // in particles we don't have acces to uv, so we use gl_PointCoord
    // since our particles don't have alpha and is black and white, we can use any r,g or b chanell as alpha
    float textureAlpha= texture(uTexture, gl_PointCoord).r;
    gl_FragColor = vec4(uColor, textureAlpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}