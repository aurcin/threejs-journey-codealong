float remap(float value, float initialMin, float initialMax, float targetMin, float targetMax) {
    return targetMin + (value - initialMin) * (targetMax - targetMin) / (initialMax - initialMin);
}