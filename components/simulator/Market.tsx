"use client";

type StallProps = {
  position: [number, number, number];
  rotation: number;
  awning: string;
};

function MarketStall({ position, rotation, awning }: StallProps) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.28, 1.55]} />
        <meshStandardMaterial color="#76543b" roughness={0.92} />
      </mesh>
      {[-1, 1].map((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}-${z}`} position={[x * 1.08, 0.38, z * 0.58]}>
            <boxGeometry args={[0.12, 0.78, 0.12]} />
            <meshStandardMaterial color="#513a2b" roughness={0.95} />
          </mesh>
        )),
      )}
      {[-1.05, 0, 1.05].map((x) => (
        <mesh key={`post-${x}`} position={[x, 2.02, -0.5]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 2.35, 7]} />
          <meshStandardMaterial color="#59402f" roughness={0.95} />
        </mesh>
      ))}
      {[-1, -0.33, 0.33, 1].map((stripe, index) => (
        <mesh
          key={`awning-${stripe}`}
          position={[stripe * 0.8, 2.95, 0]}
          rotation={[0.08, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.72, 0.14, 2.05]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? awning : "#d8c6a5"}
            roughness={0.97}
          />
        </mesh>
      ))}
      {[-0.7, 0, 0.7].map((x, index) => (
        <mesh
          key={`goods-${x}`}
          position={[x, 1.03, 0.05]}
          castShadow
        >
          {index === 1 ? (
            <sphereGeometry args={[0.25, 10, 8]} />
          ) : (
            <boxGeometry args={[0.42, 0.38, 0.42]} />
          )}
          <meshStandardMaterial
            color={["#a54e37", "#c89b48", "#70834a"][index]}
            roughness={0.9}
          />
        </mesh>
      ))}
      <mesh position={[1.45, 0.42, -0.75]} castShadow>
        <cylinderGeometry args={[0.34, 0.38, 0.75, 10]} />
        <meshStandardMaterial color="#9b7955" roughness={0.95} />
      </mesh>
    </group>
  );
}

export default function Market() {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.006, 0]}
        receiveShadow
      >
        <circleGeometry args={[18, 40]} />
        <meshStandardMaterial color="#777064" roughness={1} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, 0]}
        receiveShadow
      >
        <ringGeometry args={[16.8, 17.2, 40]} />
        <meshStandardMaterial color="#b5a88e" roughness={0.95} />
      </mesh>
      <MarketStall position={[-10, 0, -10]} rotation={Math.PI / 4} awning="#8f4135" />
      <MarketStall position={[10, 0, -10]} rotation={-Math.PI / 4} awning="#455f49" />
      <MarketStall position={[-10, 0, 10]} rotation={-Math.PI / 4} awning="#a16b36" />
      <MarketStall position={[10, 0, 10]} rotation={Math.PI / 4} awning="#674d75" />
    </group>
  );
}
