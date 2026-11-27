# Pocket Shorts — 한 편 완결 단편 (noon 레인, 매일 12:30)

> 상태: **승인·제작 중 (2026-11-01, 영주)**. 계획과 고정 출연진 시트(Yun·Gu·Tofu·Bean, Tiny Fables 의 Clover·Moss·Nutmeg)가 모두 승인되어 `config/series.json` 의 세 시리즈가 `active` 다. 매일 '단편 제작' 예약 작업이 오전에 1편 만들고 12:30 에 게시된다.

2026-11-01 영주 결정: 채널을 여러 장르 애니메이션을 보여 주는 채널로 넓힌다. 하루 2편 — 21:00 연재(Adam, night 레인) + 12:30 단편(noon 레인). **2026-11-27 변경: 하루 1편, 연재·단편 하루씩 번갈아(`config/series.json` rotation) — 단편은 격일 12:30.**
단편은 매 편 30초 안에 시작·반전·끝이 나는 옴니버스다. 어느 편부터 봐도 된다.

## 공통 규칙 (연재와 같은 것은 그대로)

- 제작·자막·음성·렌더·자체 점검·자동 게시 절차는 연재와 같다(작업지시서 4~8장, `docs/improvements.md` 적용 중 지침).
- `episodes/<YYYYMMDD-slug>/episode.json`: `{"series": "<cozy-critters|wuxia-tales>", "number": N, "title": "영어 제목"}` — `number` 는 그 시리즈 안의 번호. `season`·`next` 없음(이어지는 편이 없으므로 끝 1초 예고 띠도 없다. 마지막 문장 `HOLD: 1.0` 은 여운으로 둔다).
- 영상 처음 2.6초 띠는 `COZY CRITTERS · No.N`, 커버는 `POCKET SHORTS · COZY CRITTERS` + `No.N` + 제목(같은 틀, 테두리 색만 시리즈별: Cozy Critters 분홍·Wuxia Tales 빨강·Tiny Fables 초록, `config/series.json` 의 `cover_color`, 2026-11-01 영주 승인). 캡션 첫 줄은 게시 도구가 `Cozy Critters No.N · 제목`으로 붙인다. 고정 해시태그는 `config/series.json` 의 시리즈별 3개 + 편마다 주제 2개.
- 장르 순서: noon 레인은 `config/series.json` 의 `anthology_order`(Cozy Critters → Wuxia Tales → Tiny Fables) 순서대로, 직전 단편의 **다음 active 시리즈**를 만든다(draft 는 건너뜀).
- **교훈+코미디 공식(2026-11-01 영주 승인, 모든 단편)**: 훅(문제+질문) → 웃긴 시도 2~3번 → 반전 → 마지막 문장이 교훈 한 줄. 교훈은 설교하지 않고 짧고 웃기게. `episode.json` 에 `"lesson": "<영어 교훈>"`(카드 2줄·약 60자 이내, selfcheck `lesson_card`)을 넣으면 영상 끝 2.4초에 `TODAY'S LESSON` 카드(크림색, y 약 440~650)가 뜬다. 마지막 2.4초 장면은 y 420~700 에 얼굴·중요 글자를 두지 않는다. 마지막 문장 VO 는 'Lesson: …' 처럼 교훈을 말하고 HOLD 1.0.
- **레터박스 레이아웃 + 제작 방식 캡션 시험(2026-11-11 영주 승인, 자동 게시)**: 다음 단편 **1편만** — Wuxia Tales No.4 'Bamboo Leaf Duel'(11-12 제작, 11-13 12:30 게시) — 에 적용한다. 그 뒤 편은 주간 리포트가 성과를 비교해 계속할지 정할 때까지 기본 레이아웃으로 돌아간다.
  - `episode.json` 에 `"layout": "letterbox"`, `"lb_pill": "AI 이미지 없이 코드로만"`, `"lb_ko": "<큰 한글 훅 제목, 16자 안팎>"`(선택 `"lb_crop": <장면 위쪽 y, 기본 380>` — 가운데 칸에 scene y lb_crop~lb_crop+800 만 보인다)를 넣는다. 위 칸(y 0~560)에 제목 묶음이 영상 내내, 끝 2.4초엔 같은 칸에 교훈 카드, 아래 칸(y 1360~1920)은 흐린 장면 + 자막(`pipeline/host.html`·`subtitle_layer.js`). 장면은 인물·반전 대상이 y 400~1150 안에 오게 짜고, 미리보기 스틸로 가운데 칸 잘림을 확인한다.
  - caption.txt 영어 훅 줄은 제작 방식 훅으로: 예 `No AI images. Every frame is code. <그 편 한 줄>`(한국어 줄·질문 줄·해시태그 규칙은 그대로).
  - qa.json manual 에 `layout_trial` 항목으로 가운데 칸 잘림·위 칸 글자·아래 칸 자막 가독성을 기록한다. 참고: `docs/reviews/20261111-letterbox-reference.md`.
- 등장인물: 시리즈마다 승인된 고정 출연진(시트 승인)만 쓴다. 엑스트라는 실루엣·뒷모습·손만(시트 불필요). 새 인물·동물(고정 출연진 포함)이 필요하면 영주 승인 없이 그 편 제작 중에 코드·시트를 만들어 바로 쓰고 자동 게시한다(2026-11-01 영주 결정, 작업지시서 6장 '새 캐릭터 자동 생성').
- 단편은 매 편 독립이다. 앞 편을 몰라도 이해되게, 첫 문장에 상황+질문, 반전은 화면으로 보여 준다.
- 화면 말투: 영어 VO(내레이터) + 한글 자막(반말). 동물 시리즈는 동물이 말하지 않는다(내레이터가 속마음을 읽어 주는 방식).
- 아이디어는 각 시리즈 문서의 '아이디어 목록'에서 상태 '예정'인 가장 앞 것을 쓰고 `제작 <episode id>` 로 바꾼다. 목록이 5개 이하로 남으면 주간 리포트가 새 아이디어 10개를 '제안'으로 추가하고 영주 승인 후 '예정'으로 바꾼다.

## 시리즈

| 시리즈 | 문서 | 느낌 | 상태 |
| --- | --- | --- | --- |
| Cozy Critters | `docs/shorts/cozy-critters.md` | 귀여운 동물 일상, 소소한 반전 개그·뭉클함 | 제작 중 |
| Wuxia Tales | `docs/shorts/wuxia-tales.md` | 무협·동양 판타지, 허를 찌르는 고수 반전 | 제작 중 |
| Tiny Fables | `docs/shorts/tiny-fables.md` | 교훈 우화 코미디(토끼·거북이·다람쥐, '푹신' 그림체) | 승인·제작 중 (2026-11-01) |
