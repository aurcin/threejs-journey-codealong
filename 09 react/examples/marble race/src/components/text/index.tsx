import { Float, Text } from '@react-three/drei';

interface TextBlockProps {
  position: [number, number, number];
  text: string;
  scale?: number;
}

function TextBlock(props: TextBlockProps) {
  const { position, text, scale = 0.35 } = props;
  return (
    <group position={position}>
      <Float>
        <Text
          scale={scale}
          font='/fonts/bangers-v20-latin-regular.woff'
          maxWidth={0.5}
          textAlign='right'
          lineHeight={0.9}>
          {text}
          <meshBasicMaterial toneMapped={false} />
        </Text>
      </Float>
    </group>
  );
}

export default TextBlock;
