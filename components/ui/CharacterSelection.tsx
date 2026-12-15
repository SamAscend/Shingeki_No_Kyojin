"use client";

import { characterProfiles, type CharacterId } from "../../systems/CharacterProfiles";
import CharacterPreview3D from "../character/CharacterPreview3D";

type Props = {
  visible: boolean;
  selected: CharacterId;
  modelError: string | null;
  onSelect: (id: CharacterId) => void;
  onStart: () => void;
};

export default function CharacterSelection({
  visible,
  selected,
  modelError,
  onSelect,
  onStart,
}: Props) {
  const activeCharacter = characterProfiles.find(
    (profile) => profile.id === selected,
  );

  if (!activeCharacter) {
    throw new Error(`Character profile "${selected}" is not configured.`);
  }

  return (
    <section
      className={`character-select${visible ? "" : " is-hidden"}`}
      aria-hidden={!visible}
      aria-labelledby="character-select-title"
    >
      <div className="selection-panel">
        <p className="selection-eyebrow">FIELD ROSTER // ORIGINAL CHARACTERS</p>
        <h1 id="character-select-title">Choose your scout</h1>
        <p className="selection-intro">
          Select a movement style and ability before entering the district.
        </p>

        <div className="character-options" role="group" aria-label="Available characters">
          {characterProfiles.map((profile) => (
            <button
              key={profile.id}
              type="button"
              className={`character-option${selected === profile.id ? " is-selected" : ""}`}
              onClick={() => onSelect(profile.id)}
              aria-pressed={selected === profile.id}
            >
              <span className="character-option-name">{profile.name}</span>
              <span className="character-option-title">{profile.title}</span>
            </button>
          ))}
        </div>

        <CharacterPreview3D
          profile={activeCharacter}
          visible={visible}
        />
        <p className="model-asset-path">
          Original full-body preview · optional rigged GLB:{" "}
          <code>public{activeCharacter.assetPath}</code>
          <span> GLB animations should include idle and walk or run clips.</span>
          {modelError && <strong>Model loading error: {modelError}</strong>}
        </p>

        <div className="character-details" aria-live="polite">
          <div>
            <span className="details-label">SELECTED SCOUT</span>
            <h2>{activeCharacter.name}</h2>
            <p>{activeCharacter.description}</p>
            <ul className="character-ratings" aria-label="Character ratings">
              <li>
                <span>Movement</span>
                <strong>{activeCharacter.movementStyle}</strong>
              </li>
              <li>
                <span>Agility</span>
                <strong>{activeCharacter.agility}</strong>
              </li>
              <li>
                <span>Durability</span>
                <strong>{activeCharacter.durability}</strong>
              </li>
            </ul>
          </div>
          <div>
            <span className="details-label">SPECIAL ABILITY · T</span>
            <strong>{activeCharacter.abilityName}</strong>
            <p>{activeCharacter.abilityDescription}</p>
          </div>
        </div>

        <button className="start-simulator" type="button" onClick={onStart}>
          Enter the district
        </button>
        <p className="selection-note">
          Original roster configuration · provide your own original or licensed
          models and animation assets.
        </p>
      </div>
    </section>
  );
}
