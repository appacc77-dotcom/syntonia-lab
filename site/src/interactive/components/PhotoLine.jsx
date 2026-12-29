// Фотополоса перед вопросами на главной. Строка лежит рядом с фото, а не внутри него:
// на компьютере и планшете она поднята на фото, на телефоне остаётся под ним (.photo-line в polish.css).
export function PhotoLine() {
  return (
    <>
      <div className="relative w-full min-h-[400px] flex flex-row items-start [background:url(/assets/img-5ea791f73f.jpg)_center_/_cover] [overflow:hidden]" data-node="1272" role="img" aria-label="Екатерина Лебедева у тёплой стены"></div>
      <p className="photo-line">Можно прийти<br />без готового запроса</p>
    </>
  )
}
