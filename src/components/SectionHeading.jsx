export default function SectionHeading({ eyebrow, title, detail, light = false }) {
  return <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-3 text-[10px] font-black tracking-[.32em] text-[#ed1c24]">{eyebrow}</p><h2 className={`font-display text-4xl font-black uppercase leading-none sm:text-5xl ${light ? 'text-[#111]' : 'text-white'}`}>{title}</h2></div>{detail && <p className={`max-w-sm text-sm leading-6 ${light ? 'text-black/55' : 'text-white/45'}`}>{detail}</p>}</div>
}
