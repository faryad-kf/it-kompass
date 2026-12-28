import { LuCheck, LuPlus } from 'react-icons/lu'
import { phrases, situations } from '../content'
import type { Situation } from '../types/content'
import { T, Label, useT } from '../i18n'
import { Head } from '../components/common'
import { Speak, Text } from '../components/text'
import { go, useRoute } from '../router'
import { startPhrase, useProgress } from '../storage/store'
import { phraseCardId } from '../services/progress'

export default function German() {
  const s = useProgress(), t = useT(), { query } = useRoute()
  const at = (situations.find(x => x.id === query.get('s'))?.id ?? 'phone') as Situation
  return (
    <>
      <Head k="german"><p><T k="germanIntro" /></p></Head>
      <div className="tabs">{situations.map(x => <button key={x.id} aria-pressed={x.id === at} onClick={() => go(`/deutsch?s=${x.id}`, true)}><Label v={x.name} /></button>)}</div>
      <ul className="rows">
        {phrases.filter(p => p.situation === at).map(p => {
          const has = s.cards.has(phraseCardId(p.id))
          return (
            <li key={p.id} className="phrase">
              <div className="stack" style={{ gap: 6 }}>
                <Text v={p.text} className="say" />
                <Text v={p.use} className="muted small" />
                <div><span className="tag" title={t('register')}>{p.register === 'neutral' ? <T k="regNeutral" /> : p.register}</span></div>
              </div>
              <div className="row" style={{ gap: 2, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                <Speak text={p.text[0]} />
                <button className="icon-btn" disabled={has} aria-pressed={has} aria-label={t(has ? 'inCards' : 'addToCards')} title={t(has ? 'inCards' : 'addToCards')} onClick={() => startPhrase(p.id)}>{has ? <LuCheck size={19} /> : <LuPlus size={19} />}</button>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
