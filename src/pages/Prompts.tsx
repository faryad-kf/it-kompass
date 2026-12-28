import { useState } from 'react'
import { LuCheck, LuCopy, LuShieldAlert } from 'react-icons/lu'
import { prompts, termById } from '../content'
import type { PromptExample } from '../types/content'
import { T, Label, useLang, useT } from '../i18n'
import { Head, TermChips } from '../components/common'
import { Text } from '../components/text'
import { copyText } from '../services/download'

export default function Prompts() {
  return (
    <>
      <Head k="prompts"><p><T k="promptsIntro" /></p></Head>
      <section className="box rules"><h2><LuShieldAlert size={19} aria-hidden="true" /><T k="promptRules" /></h2><ul className="bul"><li><T k="promptRule1" /></li><li><T k="promptRule2" /></li><li><T k="promptRule3" /></li></ul><p className="small muted"><T k="promptNoApi" /></p><p className="small"><a href="#/lernpfade/ai-support"><T k="openPath" /></a></p></section>
      <ul className="rows" style={{ marginTop: 24 }}>{prompts.map(p => <Item key={p.id} p={p} />)}</ul>
    </>
  )
}

function Item({ p }: { p: PromptExample }) {
  const lang = useLang(), t = useT()
  const [done, setDone] = useState(false)
  const copy = (i: 0 | 1) => copyText(p.prompt[i]).then(ok => { if (ok) { setDone(true); setTimeout(() => setDone(false), 2500) } })
  return (
    <li className="stack" style={{ padding: '22px 0', gap: 12 }}>
      <div><h2><Label v={p.title} /></h2><Text v={p.use} className="muted" /></div>
      <div className="prompt-box"><Text v={p.prompt} /></div>
      <div className="row">
        {lang !== 'en' && <button className="btn small-btn" onClick={() => copy(0)}>{done ? <LuCheck size={16} /> : <LuCopy size={16} />}{done ? t('copied') : 'Deutsch kopieren'}</button>}
        {lang !== 'de' && <button className="btn small-btn" onClick={() => copy(1)}>{done ? <LuCheck size={16} /> : <LuCopy size={16} />}{done ? t('copied') : 'Copy English'}</button>}
      </div>
      <div><p className="small muted"><T k="promptCheck" /></p><Text v={p.check} /></div>
      <TermChips list={p.terms.map(x => termById.get(x)).filter(x => !!x)} />
    </li>
  )
}
