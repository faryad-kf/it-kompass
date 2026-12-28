/** Reads a text aloud with a voice of the device, if there is a suitable one. */
export const canSpeak = () => typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'

export function speak(text: string, lang: 'de' | 'en') {
  if (!canSpeak()) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const wanted = lang === 'de' ? ['de-DE', 'de-AT', 'de'] : ['en-GB', 'en-US', 'en']
  const voices = speechSynthesis.getVoices()
  const voice = wanted.map(w => voices.find(v => v.lang.replace('_', '-').startsWith(w))).find(Boolean)
  if (voice) u.voice = voice
  u.lang = voice?.lang ?? wanted[0]
  u.rate = 0.95
  speechSynthesis.speak(u)
}
