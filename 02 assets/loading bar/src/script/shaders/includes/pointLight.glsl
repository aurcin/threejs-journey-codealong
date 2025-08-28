vec3 pointLight(vec3 color, float intensity, vec3 normal, vec3 lightPosition, vec3 viewDirection, float shininess, vec3 position, float decayFactor) {
    vec3 lightDelta = lightPosition - position;
    float lightDistance = length(lightDelta);
    vec3 lightDirection = normalize(lightDelta);
    vec3 lightReflection = reflect(-lightDirection, normal);

    // shading
    float shading = dot(normal, lightDirection);
    shading = max(0.0, shading);

    // bouncing light
    float specular = - dot(lightReflection, viewDirection);
    specular = max(0.0, specular);
    specular = pow(specular, shininess);

    // decay
    float decay = 1.0 - lightDistance * decayFactor;
    decay = max(0.0, decay);
 
    vec3 finalColor = color * intensity * shading * decay;
    vec3 finalSpecular = color * intensity * specular * decay;
    return finalColor + finalSpecular;
}