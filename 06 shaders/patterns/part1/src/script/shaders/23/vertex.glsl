varying vec2 vUv; // variable we send to fragment shader

void main(){
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);

    vUv = uv; // we take uv coordinates from the geometry and send them to fragment shader as varying variable
}

