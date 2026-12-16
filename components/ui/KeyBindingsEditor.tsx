"use client";

import { useState, type KeyboardEvent } from "react";

import {
  formatKeyBinding,
  reservedKeyCodes,
  type KeyBindingName,
  type KeyBindings,
} from "../../systems/KeyBindings";

type Props = {
  bindings: KeyBindings;
  title: string;
  captureHint: string;
  duplicateHint: string;
  actionLabels: Record<KeyBindingName, string>;
  onChange: (bindings: KeyBindings) => void;
};

const actions: readonly KeyBindingName[] = [
  "forward",
  "backward",
  "left",
  "right",
  "sprint",
  "jump",
  "interact",
  "transform",
  "specialAbility",
];
export default function KeyBindingsEditor({
  bindings,
  title,
  captureHint,
  duplicateHint,
  actionLabels,
  onChange,
}: Props) {
  const [capturing, setCapturing] = useState<KeyBindingName | null>(null);
  const [notice, setNotice] = useState("");

  const captureKey = (
    event: KeyboardEvent<HTMLButtonElement>,
    action: KeyBindingName,
  ) => {
    if (capturing !== action) return;
    event.preventDefault();
    event.stopPropagation();
    if (reservedKeyCodes.has(event.code)) {
      setNotice(duplicateHint);
      return;
    }
    const duplicate = actions.some(
      (other) => other !== action && bindings[other] === event.code,
    );
    if (duplicate) {
      setNotice(duplicateHint);
      return;
    }

    onChange({ ...bindings, [action]: event.code });
    setNotice("");
    setCapturing(null);
  };

  return (
    <fieldset className="key-bindings-editor">
      <legend>{title}</legend>
      {actions.map((action) => (
        <button
          key={action}
          type="button"
          className="key-binding-row"
          aria-pressed={capturing === action}
          onClick={() => {
            setNotice("");
            setCapturing(action);
          }}
          onKeyDown={(event) => captureKey(event, action)}
          onBlur={() => setCapturing(null)}
        >
          <span>{actionLabels[action]}</span>
          <kbd>{capturing === action ? captureHint : formatKeyBinding(bindings[action])}</kbd>
        </button>
      ))}
      {notice && <p className="key-binding-notice" role="status">{notice}</p>}
    </fieldset>
  );
}
