/**
 * GDigital name card placeholders.
 *
 * Grace: replace NAME_CARD_DISPLAY_NAME when the real name is ready.
 * NAME_CARD_PROFILE_PICTURE_PATH uses the GDigital POS logo.
 *
 * Leave NAME_CARD_PROFILE_PICTURE_PATH as PLACEHOLDER_PROFILE_PICTURE_PATH
 * to keep the neutral avatar.
 */
export const NAME_CARD_DISPLAY_NAME = "GDigital";
export const NAME_CARD_PROFILE_PICTURE_PATH = "/gdigital-pos-logo.png";

export function hasCustomNameCardPhoto(path = NAME_CARD_PROFILE_PICTURE_PATH) {
  const value = path.trim();
  return Boolean(value) && value !== "PLACEHOLDER_PROFILE_PICTURE_PATH";
}

export function nameCardDisplayName(name = NAME_CARD_DISPLAY_NAME) {
  const value = name.trim();
  if (!value || value === "PLACEHOLDER_NAME_CARD_NAME") return "";
  return value;
}
