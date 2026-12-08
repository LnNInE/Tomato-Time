export interface UserAvatarPreset {
  id: string;
  src: string;
  ext: "png" | "jpg" | "webp";
}

export const USER_AVATAR_PRESETS: UserAvatarPreset[] = [
  { id: "1", src: "/user/幽影.png", ext: "png" },
  { id: "2", src: "/user/慕蝶.png", ext: "png" },
  { id: "3", src: "/user/捷丰.png", ext: "png" },
  { id: "4", src: "/user/瑞纳.png", ext: "png" },
  { id: "5", src: "/user/霓虹.png", ext: "png" },
];

export const AVATAR_PRESETS = USER_AVATAR_PRESETS;
export const VALID_AVATAR_IDS = new Set(USER_AVATAR_PRESETS.map((p) => p.id));

export function findAvatarPreset(id: string | null | undefined): UserAvatarPreset | undefined {
  if (!id) return undefined;
  return USER_AVATAR_PRESETS.find((p) => p.id === id);
}

export function fallbackAvatar(name: string): { preset: UserAvatarPreset; initial: string } {
  const s = name || "?";
  let hash = 0;
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  const preset = USER_AVATAR_PRESETS[hash % USER_AVATAR_PRESETS.length];
  return {
    preset,
    initial: s.charAt(0).toUpperCase(),
  };
}

export function resolveAvatarSrc(input: {
  image: string | null | undefined;
  name: string;
}): { src: string; id: string } {
  const { image, name } = input;

  if (image) {
    const preset = findAvatarPreset(image);
    if (preset) return { src: preset.src, id: preset.id };
    if (/^(https?:|\/|data:)/i.test(image)) return { src: image, id: "url" };
  }

  const { preset } = fallbackAvatar(name);
  return { src: preset.src, id: preset.id };
}
