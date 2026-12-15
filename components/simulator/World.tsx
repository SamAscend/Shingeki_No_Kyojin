"use client";

import AmbientLife from "./AmbientLife";
import Buildings from "./Buildings";
import CityWalls from "./CityWalls";
import Market from "./Market";
import Roads from "./Roads";
import RuralBridge from "./RuralBridge";
import StreetProps from "./StreetProps";
import Vegetation from "./Vegetation";
import type { TransformationBlast } from "../../systems/WorldDamage";

export default function World({ blast }: { blast: TransformationBlast | null }) {
  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.08, 0]}
        receiveShadow
      >
        <planeGeometry args={[540, 540]} />
        <meshStandardMaterial color="#59634d" roughness={1} />
      </mesh>
      <Roads />
      <Market />
      <RuralBridge />
      <Buildings blast={blast} />
      <Vegetation />
      <CityWalls />
      <StreetProps />
      <AmbientLife blast={blast} />
      <ambientLight intensity={0.48} />
      <directionalLight
        position={[-45, 70, 32]}
        color="#ffe4bd"
        intensity={2.25}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <hemisphereLight args={["#b9d8f1", "#5a6046", 0.72]} />
    </>
  );
}
