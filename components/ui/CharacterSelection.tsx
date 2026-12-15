"use client";

import { characterProfiles, type CharacterId } from "../../systems/CharacterProfiles";
import CharacterPreview3D from "../character/CharacterPreview3D";
import { getMessages, type Language } from "../../systems/Localization";

type Props = {
  visible: boolean;
  selected: CharacterId;
  modelError: string | null;
  language: Language;
  onSelect: (id: CharacterId) => void;
  onStart: () => void;
  onBack: () => void;
};

export default function CharacterSelection({
  visible,
  selected,
  modelError,
  language,
  onSelect,
  onStart,
  onBack,
}: Props) {
  const copy = getMessages(language);
  const text = copy.selection;
  const activeCharacter = characterProfiles.find(
    (profile) => profile.id === selected,
  );
  const activeCharacterCopy = copy.characters[selected];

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
        <div className="selection-topline">
          <button type="button" className="selection-back" onClick={onBack}>
            ← {text.back}
          </button>
          <p className="selection-eyebrow">{text.eyebrow}</p>
        </div>
        <h1 id="character-select-title">{text.title}</h1>
        <p className="selection-intro">{text.description}</p>

        <div
          className="character-options"
          role="group"
          aria-label={text.charactersLabel}
        >
          {characterProfiles.map((profile) => (
            <button
              key={profile.id}
              type="button"
              className={`character-option${selected === profile.id ? " is-selected" : ""}`}
              onClick={() => onSelect(profile.id)}
              aria-pressed={selected === profile.id}
            >
              <span className="character-option-name">{profile.name}</span>
              <span className="character-option-title">
                {copy.characters[profile.id].title}
              </span>
            </button>
          ))}
        </div>

        <CharacterPreview3D
          profile={activeCharacter}
          visible={visible}
          language={language}
        />
        <p className="model-asset-path">
          {text.assetNote}{" "}
          <code>public{activeCharacter.assetPath}</code>
          <span> {text.animationNote}</span>
          {modelError && (
            <strong>
              {text.modelError}: {modelError}
            </strong>
          )}
        </p>

        <div className="character-details" aria-live="polite">
          <div>
            <span className="details-label">{text.selected}</span>
            <h2>{activeCharacter.name}</h2>
            <p>{activeCharacterCopy.description}</p>
            <ul className="character-ratings" aria-label={text.ratingsLabel}>
              <li>
                <span>{text.movement}</span>
                <strong>{activeCharacterCopy.movement}</strong>
              </li>
              <li>
                <span>{text.agility}</span>
                <strong>{activeCharacterCopy.agility}</strong>
              </li>
              <li>
                <span>{text.durability}</span>
                <strong>{activeCharacterCopy.durability}</strong>
              </li>
            </ul>
          </div>
          <div>
            <span className="details-label">{text.ability}</span>
            <strong>{activeCharacterCopy.abilityName}</strong>
            <p>{activeCharacterCopy.abilityDescription}</p>
          </div>
        </div>

        <button className="start-simulator" type="button" onClick={onStart}>
          {text.enter}
        </button>
        <p className="selection-note">{text.rosterNote}</p>
      </div>
    </section>
  );
}
