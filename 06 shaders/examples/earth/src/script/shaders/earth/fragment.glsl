#define CLOUD_FACTOR 0.5

uniform sampler2D uDayTexture;
uniform sampler2D uNightTexture;
uniform sampler2D uSpecularCloudsTexture;
uniform vec3 uSunDirection;
uniform vec3 uDayColor;
uniform vec3 uNightColor;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main(){
    vec3 viewDirection = normalize(vPosition - cameraPosition);
    vec3 normal = normalize(vNormal);
    vec3 color = vec3(0.0);

    float sunOrientation = dot(uSunDirection, normal);

    // day / night colors
    vec3 dayColor = texture2D(uDayTexture, vUv).rgb;
    vec3 nightColor = texture2D(uNightTexture, vUv).rgb;
    float nightDayMix = smoothstep(-0.25, 0.5, sunOrientation);
    color = mix(nightColor, dayColor, nightDayMix);

    // specular clouds
    vec2 specularCloudsColor = texture(uSpecularCloudsTexture, vUv).rg;
    float cloudsMix = specularCloudsColor.g;
    cloudsMix = smoothstep(CLOUD_FACTOR, 1.0, cloudsMix);
    cloudsMix *= nightDayMix; // remove cloud in dark side
    color = mix(color, vec3(1.0), cloudsMix);

    // fresnel
    float fresnel = dot(viewDirection, normal) + 1.0;
    fresnel = pow(fresnel, 2.0);

    // atmosphere
    float atmosphereMix = smoothstep(-0.5, 1.0, sunOrientation);
    vec3 atmosphereColor = mix(uNightColor, uDayColor, atmosphereMix);
    color = mix(color, atmosphereColor, fresnel * atmosphereMix);

    // specular
    vec3 reflection = reflect(-uSunDirection, normal);
    float specular = - dot(reflection, viewDirection);
    specular = max(0.0, specular);
    specular = pow(specular, 32.0);
    specular *= specularCloudsColor.r; // to see specular only on water

    vec3 specularColor =  mix(vec3(1.0), atmosphereColor, fresnel);
    color += specular * specularColor;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment> 
    #include <colorspace_fragment>
}