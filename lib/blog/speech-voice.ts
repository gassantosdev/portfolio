const PREFERRED_VOICE_NAMES = [
  "microsoft maria",
  "google português do brasil",
  "google portugues do brasil",
  "luciana",
  "francisca",
  "fernanda",
];

function normalizeVoiceName(name: string) {
  return name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function isBrazilianPortugueseVoice(voice: SpeechSynthesisVoice) {
  const lang = voice.lang.toLowerCase();
  return lang === "pt-br" || lang.startsWith("pt-br-") || lang.startsWith("pt_br");
}

function voiceScore(voice: SpeechSynthesisVoice) {
  const normalizedName = normalizeVoiceName(voice.name);
  const preferredIndex = PREFERRED_VOICE_NAMES.findIndex((candidate) =>
    normalizedName.includes(normalizeVoiceName(candidate)),
  );

  if (preferredIndex >= 0) {
    return 100 - preferredIndex;
  }

  if (voice.localService) {
    return 10;
  }

  return 1;
}

export function pickBrazilianPortugueseVoice(voices: SpeechSynthesisVoice[]) {
  const brazilianVoices = voices.filter(isBrazilianPortugueseVoice);
  if (brazilianVoices.length === 0) return null;

  return brazilianVoices.sort((a, b) => voiceScore(b) - voiceScore(a))[0];
}
