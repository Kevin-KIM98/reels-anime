# 대본 · 음성 · 자막

## script.md 형식

```
# <영어 제목> — 대본

LEAD: 0.4

## S01 | Hook — 장면 설명
VO: I killed the Demon King. Then I woke up seven.
KO: 마왕을 죽였다. / 눈 떠 보니 일곱 살이었다.

## S05 | Pause — 반전 직전
VO: Something falls from the sky.
KO: 하늘에서 뭔가 떨어진다.
HOLD: 0.5

## S09 | Day One
VO: Ten years to be the strongest again.
KO: 10년 안에 / 다시 최강이 된다.
HOLD: 1.0
```

- `## S01 | 이름`이 장면 하나. 한 장면에 VO/KO 짝을 여러 개 둘 수 있다(`S03-1`, `S03-2`…).
- `VO:` 영어 한 문장(12단어 이하). `KO:` 한글 자막, ` / `가 줄바꿈, 한 줄 16자·2줄 이하(공백·문장부호 포함, qa.py가 검사).
- `LEAD: 초` (첫 장면 전): 첫 문장 앞 무음. 제목 띠·자막·음성이 0초에 한꺼번에 뜨지 않게 0.4초를 둔다.
- `HOLD: 초` (문장 뒤): 그 장면 끝의 무음 정지. 반전 직전 0.5초, 마지막 문장 1.0초(예고 띠 자리).
- 문장 사이 간격은 0.15초 고정(`subtitles.py GAP`, `render.py`와 같다).

## 대본 규칙

- 구조: 원하는 것 → 대가 → 반전 → 한 줄 여운(또는 다음 편 떡밥). 첫 문장에 상황과 질문이 담기게.
- 총 70단어 안팎(최대 75), 30초 영상에 무음(간격+HOLD+리드인) 4초 이상. 1화는 83단어·무음 2.4초라 쉴 틈이 없었다.
- 숫자는 영어에서도 숫자로 쓴다(`3,650 days`). 풀어 쓰면 TTS도 길고 영어 자막도 어색하다.
- 말만 있고 새 정보·동작이 없는 문장(걸어 들어오는 동안 하는 말 등)은 빼거나 동작에 붙인다.
- 한글은 직역보다 말맛. 말투(반말/존댓말)는 channel.yaml대로 채널 전체 고정. 영어 학습 채널이 아니면 영어 줄 표시(`show_english_line_in_subtitle`)는 선택.
- 이름·고유어는 `pipeline/lexicon.tsv`(탭 구분 `단어<TAB>발음`)에 넣어 Kokoro `--lexicon`으로 넘긴다. Claude는 소리를 못 들으므로 발음 확인이 필요한 단어를 보고에 적는다.
- 실제 사건·통계는 확인한 것만. 창작 이야기면 brief.md에 "창작, 실제 사건 없음"을 적는다.

## 음성 (kokoro-narration 스킬)

```bash
python3 pipeline/subtitles.py extract episodes/<id>          # audio/vo.json  [{"id":"S01-1","text":…}]
~/.cache/kokoro/venv/bin/python -I <kokoro>/scripts/narrate.py --json episodes/<id>/audio/vo.json \
  --out episodes/<id>/audio --voice <voice_id> --speed <speed> [--lexicon pipeline/lexicon.tsv]
python3 pipeline/subtitles.py build episodes/<id>            # manifest.json 길이 → subtitles.json
```

Kokoro가 아직 없을 때(시험·미리보기): `audio/manifest.json`을 단어 수 × 0.36초 정도로 추정해 `"estimated": true`를 붙여 두고 스틸만 뽑는다. 실제 음성이 나오면 다시 build 한다.

`subtitles.json`: `total`, `lead`, `scenes[{id,start,end}]`, `cues[{id,scene,start,end,en,ko[]}]`. 장면 길이 = 그 장면 문장들 + 간격 + HOLD. 장면 코드의 `W.ctx().dur`·`W.cueStart(i)`가 이 값을 받는다.

## 자막 레이어 (pipeline/subtitle_layer.js, 장면 코드가 건드리지 않는다)

- 한글 Pretendard Bold 56px 흰 글자 + 검은 외곽선 6px, 가운데 x=470(오른쪽 UI 피함), y 1292부터 70px 간격. 영어 줄은 36px, y 1222.
- 각 자막은 다음 자막이 시작될 때까지 유지(간격·HOLD 동안 깜빡이지 않게).
- `episode.json` `{"season":S,"number":N,"title":"…","next":"…"}`: 처음 2.6초 `SEASON S · EP.N` + 제목 띠(y 162~330), `next`가 있으면 끝 1.0초(+끝 여유 0.4초) `NEXT · EP.N+1` + 다음 편 제목 띠. 둘 다 영어(화면 속 글자 규칙).
- 자막 크기·위치·띠 모양을 바꾸는 것은 모든 편에 영향을 주므로 사용자 확인 후에만.
