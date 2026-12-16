export type KeyBindingName =
  | "forward"
  | "backward"
  | "left"
  | "right"
  | "sprint"
  | "jump"
  | "interact"
  | "transform"
  | "specialAbility";

export type KeyBindings = Record<KeyBindingName, string>;

export const defaultKeyBindings: KeyBindings = {
  forward: "KeyW",
  backward: "KeyS",
  left: "KeyA",
  right: "KeyD",
  sprint: "ShiftLeft",
  jump: "Space",
  interact: "KeyE",
  transform: "KeyT",
  specialAbility: "KeyQ",
};

const bindingNames: readonly KeyBindingName[] = [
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

export const reservedKeyCodes = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyF",
  "KeyR",
  "KeyV",
  "Escape",
]);

export function isKeyBindings(value: unknown): value is KeyBindings {
  if (value === null || typeof value !== "object") return false;
  const bindings = value as Record<string, unknown>;
  const codes = bindingNames.map((name) => bindings[name]);
  return (
    bindingNames.every(
      (name) =>
        typeof bindings[name] === "string" &&
        bindings[name].length > 0 &&
        bindings[name].length <= 32,
    ) &&
    new Set(codes).size === bindingNames.length &&
    codes.every(
      (code): code is string =>
        typeof code === "string" && !reservedKeyCodes.has(code),
    )
  );
}

export function formatKeyBinding(code: string) {
  if (code === "Space") return "Space";
  if (code === "ShiftLeft") return "Left Shift";
  if (code === "ShiftRight") return "Right Shift";
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (code.startsWith("Arrow")) return `Arrow ${code.slice(5)}`;
  return code;
}
