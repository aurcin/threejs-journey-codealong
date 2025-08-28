vec3 directionalLight(vec3 color, float intensity, vec3 normal, vec3 lightPosition, vec3 viewDirection, float shininess) {
    vec3 lightDirection = normalize(lightPosition);
    vec3 lightReflection = reflect(-lightDirection, normal);

    // shading
    float shading = dot(normal, lightDirection);
    shading = max(0.0, shading);

    // bouncing light
    float specular = - dot(lightReflection, viewDirection);
    specular = max(0.0, specular);
    specular = pow(specular, shininess);
 
    vec3 finalColor = color * intensity * shading;
    vec3 finalSpecular = color * intensity * specular;
    return finalColor + finalSpecular;
}
