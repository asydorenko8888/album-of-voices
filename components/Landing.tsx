import {TEMPLATES} from '@/lib/templates';
import WaitlistForm from './WaitlistForm';
import {jsonLd} from '@/lib/seo';
export default function Landing({lang}:{lang:'en'|'ua'}){
 const ua=lang==='ua';
 return <main style={{maxWidth:980,margin:'0 auto',padding:24}}>
  <script type='application/ld+json' dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd(lang))}}/><header style={{display:'flex',justifyContent:'space-between'}}><strong>Album of Voices</strong><nav><a href='/'>EN</a> · <a href='/ua'>UA</a> · <a href='/dashboard'>{ua?'Створити альбом':'Create album'}</a></nav></header>
  <section style={{padding:'64px 0'}}><h1 style={{fontSize:48}}>{ua?'Запишіть їхні голоси, поки вони поруч.':'Record their voices while they are still near.'}</h1>
  <blockquote>{ua?'«Я втратив дуже багато фото і відео під час поранення. Я втратив друзів, а зараз я вже не памʼятаю їхні голоси. І так мільйони людей в Україні. Та й по світу також.»':'"I lost a great many photos and videos when I was wounded. I lost friends, and now I no longer remember their voices. Millions of people in Ukraine live with the same loss. And around the world, too."'}</blockquote>
  <p>{ua?'Ваш альбом. Ваше посилання. Ваші голоси — збережені.':'Your album. Your link. Your voices — kept.'}</p>
  <p><strong>$39</strong> {ua?'шаблон одноразово':'template one-time'} + <strong>$29/{ua?'рік':'year'}</strong> {ua?'або':'or'} $3/{ua?'міс':'month'}</p>
  <WaitlistForm lang={lang}/><a href='/dashboard'><button style={{fontSize:20,padding:'14px 28px'}}>{ua?'Створити альбом':'Create your album'}</button></a></section>
  <section><h2>{ua?'Шаблони':'Templates'}</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:16}}>
  {TEMPLATES.map(t=><article key={t.id} style={{background:t.theme.bg,border:`2px solid ${t.theme.accent}`,padding:20,borderRadius:12}}><h3>{ua?t.ua:t.en}</h3>{t.demo?<a href={t.demo}>{ua?'Живе демо':'Live demo'}</a>:<span>{ua?'Головний шаблон':'Main template'}</span>}</article>)}
  </div></section>
  <section style={{padding:32}}><h2>{ua?'Альбом ніколи не видаляється за несплату.':'Your album is never deleted for non-payment.'}</h2>
  <p>{ua?'Підписка закінчилася — альбом тільки для читання. Дивитися можна завжди, експорт архіву в один клік. Щомісяця: 50 фото, 5 відео до 3 хв, 10 аудіо, текст без меж.':'Subscription ends — album becomes read-only. Viewing always works, one-click archive export. Monthly: 50 photos, 5 videos up to 3 min, 10 audio, unlimited text.'}</p></section>
  <footer>© 2026 Album of Voices · Professor Web Studio · <a href='https://professorwebstudio.com'>professorwebstudio.com</a></footer></main>;}
