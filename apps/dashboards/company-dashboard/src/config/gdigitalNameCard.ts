/**
 * GDigital name card placeholders.
 *
 * Grace: replace the two values below when the real name and photo are ready.
 * - NAME_CARD_DISPLAY_NAME: the name shown on the card
 * - NAME_CARD_PROFILE_PICTURE_PATH: a public path such as /gdigital/profile.jpg
 *
 * Leave NAME_CARD_PROFILE_PICTURE_PATH as PLACEHOLDER_PROFILE_PICTURE_PATH
 * to keep the neutral avatar.
 */
export const NAME_CARD_DISPLAY_NAME = "PLACEHOLDER_NAME_CARD_NAME";
export const NAME_CARD_PROFILE_PICTURE_PATH = "PLACEHOLDER_PROFILE_PICTURE_PATH";

export function hasCustomNameCardPhoto(path = NAME_CARD_PROFILE_PICTURE_PATH) {
  const value = path.trim();
  return Boolean(value) && value !== "PLACEHOLDER_PROFILE_PICTURE_PATH";
}

export function nameCardDisplayName(name = NAME_CARD_DISPLAY_NAME) {
  const value = name.trim();
  if (!value || value === "PLACEHOLDER_NAME_CARD_NAME") return "";
  return value;
}
