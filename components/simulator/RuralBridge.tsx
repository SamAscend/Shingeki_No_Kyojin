"use client";

function Fence({
  position,
  length,
  rotation,
}: {
  position: [number, number, number];
  length: number;
  rotation: number;
}) {
  const postCount = Math.floor(length / 2.4);
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[0, 0.9].map((height) => (
        <mesh key={height} position={[0, height + 0.65, 0]}>
          <boxGeometry args={[length, 0.14, 0.14]} />
          <meshStandardMaterial color="#59402d" roughness={0.98} />
        </mesh>
      ))}
      {Array.from({ length: postCount + 1 }, (_, index) => (
        <mesh
          key={index}
          position={[-length / 2 + (index * length) / postCount, 0.7, 0]}
          castShadow
        >
          <boxGeometry args={[0.18, 1.4, 0.18]} />
          <meshStandardMaterial color="#493526" roughness={0.98} />
        </mesh>
      ))}
    </group>
  );
}

export default function RuralBridge() {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.045, 140]}
      >
        <planeGeometry args={[120, 5]} />
        <meshStandardMaterial
          color="#465d5b"
          roughness={0.35}
          metalness={0.08}
        />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.035, 140]}
        receiveShadow
      >
        <planeGeometry args={[8, 10]} />
        <meshStandardMaterial color="#777064" roughness={0.98} />
      </mesh>
      {[-3.7, 3.7].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.72, 140]} castShadow>
            <boxGeometry args={[0.22, 1.2, 10]} />
            <meshStandardMaterial color="#766c5b" roughness={0.98} />
          </mesh>
          {[-4, -2, 0, 2, 4].map((offset) => (
            <mesh key={offset} position={[x, 0.72, 140 + offset]} castShadow>
              <boxGeometry args={[0.28, 1.4, 0.3]} />
              <meshStandardMaterial color="#8c806b" roughness={0.98} />
            </mesh>
          ))}
        </group>
      ))}
      <Fence position={[35, 0, 143]} length={20} rotation={0} />
      <Fence position={[45, 0, 133]} length={20} rotation={Math.PI / 2} />
      <Fence position={[35, 0, 123]} length={20} rotation={0} />
      <Fence position={[25, 0, 133]} length={20} rotation={Math.PI / 2} />
      <mesh position={[35, 0.38, 133]} castShadow>
        <boxGeometry args={[2.8, 0.76, 2.2]} />
        <meshStandardMaterial color="#775334" roughness={0.95} />
      </mesh>
      <mesh position={[35, 0.79, 133]}>
        <boxGeometry args={[3, 0.12, 2.4]} />
        <meshStandardMaterial color="#59402d" roughness={0.98} />
      </mesh>
    </group>
  );
}
