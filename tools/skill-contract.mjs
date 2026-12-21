import { encode } from "gpt-tokenizer/encoding/o200k_base";

// The same exact pinned tokenizer, ordinary special-marker treatment, and raw text as the host.
const ordinary = { allowedSpecial: new Set(), disallowedSpecial: new Set() };
export const countSkillTokens = text => encode(text, ordinary).length;
const PLUGIN_ID = /^[a-z0-9]+(\.[a-z0-9-]+){2,}$/;
export function validateRecommendations(ids) {
  return Array.isArray(ids) && ids.length <= 32 && new Set(ids).size === ids.length &&
    ids.every(id => typeof id === "string" && id.length >= 6 && id.length <= 64 && PLUGIN_ID.test(id));
}

// Matches Firefly-Agent src/shared/plugin-manifest/semver.ts, not an npm version range.
const EXACT_SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;
export const validMinimumHostVersion = value => typeof value === "string" && EXACT_SEMVER.test(value);

// This is only eligibility for listing on the legacy URL, never trust/approval of a Skill.
// These native-field restrictions are copied from v1.2.2's external-review.ts and skill-metadata.ts.
const legacyKeys = new Set(["name","description","license","version","metadata","modes","effectKind","tools"]);
export function legacyReaderAcceptsFields(data) {
  return Object.keys(data).every(key => legacyKeys.has(key))
    && (data.modes === undefined || data.modes.every(mode => mode === "work" || mode === "code"))
    && (data.tools === undefined || (data.tools.length > 0 && data.tools.length <= 32
      && new Set(data.tools).size === data.tools.length && data.tools.every(tool => /^[a-z][a-z0-9_]{0,63}$/.test(tool))));
}
