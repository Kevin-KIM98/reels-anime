# 렌더 · 자동 검수 · 개선 루프

## 렌더

```bash
python3 pipeline/render.py episodes/<id> [--cover-at 2.2]
```

문장 mp3를 0.15초 간격(+HOLD, +LEAD)으로 잇고 → 배경음악(있으면 -15 dB, 끝 1.5초 페이드) → -14 LUFS(측정→이득→리미터 -1.5 dBFS, 반복 보정) → 음량으로 립싱크 레벨(`audio/mouth.json`) → `host.html`을 Playwright로 열어 30fps 캡처 → ffmpeg H.264(crf 20, veryfast) + AAC 192k, faststart → `out/final.mp4`, `out/cover.jpg`. 끝 여유 0.4초.
필요한 것: python3(pyyaml), ffmpeg, node + playwright(Chromium). GitHub Actions에서는 `render-setup` 액션이 깐다.

## 자동 검수

```bash
python3 pipeline/qa.py episodes/<id>      # → qa.json, frames/qa-S0N.png (장면 중간 프레임)
```

| 검사 | 기준 |
| --- | --- |
| resolution / fps / codec | 1080×1920, 30, h264+aac |
| length | channel.yaml `length_seconds` ± 2초 |
| loudness / no_clipping | -14 LUFS ± 1, true peak ≤ -1 dBFS |
| subtitle_lines | KO 한 줄 ≤16자, ≤2줄, 빈 줄 없음 |
| subtitle_coverage | 모든 VO에 KO |
| subtitle_timing | 자막 길이 합 = 음성 길이 합 (±0.1초) |
| no_blank_frames | 0.5초마다 픽셀 분산 ≥ 20 |

실패하면 원인을 고쳐 **1회만** 재렌더. 또 실패하면 멈추고 보고한다(자동 게시 채널에서는 통과하지 못한 편을 main에 올리지 않는다).

## 육안 검수 (qa.json `manual`에 기록)

`frames/qa-S0N.png`와 `--stills`로 뽑은 반전 전후·처음·끝 프레임을 직접 열어 본다: 얼굴·글자 잘림, 안전 영역, 캐릭터 색·비율이 시트와 같은지, 자막이 몸에 겹치는지, 제목·예고 띠와 겹침, 한글 맞춤법·말투, 최근 14일 게시물과 주제 중복. Claude는 소리를 못 들으니 발음 확인 단어를 적는다.

```bash
python3 <skill>/scripts/analyze_episode.py episodes/<id>     # 단어 수·무음·반전 시점·배경 연속·scale·립싱크 누락 표
```

## 자체 점검 (자동 게시 채널의 유일한 관문)

```bash
python3 pipeline/selfcheck.py episodes/<id>   # → selfcheck.json, frames/selfcheck-grid.png
```

자동 항목(qa.py 통과, VO 12단어, KO 16자·2줄, 캡션 형식, 해시태그 ≤5, episode.json, 대장 항목, 영상 미커밋)이 하나라도 실패하면 게시 금지. WARN(단어 수·무음·LEAD·HOLD·next·scale·립싱크·캡션 질문)은 고치거나 qa.json manual 에 이유를 적는다. 그다음 격자 PNG(첫 0.2·1초, 장면별 가운데, 반전 직전·직후, 마지막 0.5초)를 직접 열어 잘림·안전 영역·띠 겹침·시트 일치·그림 깨짐·동작 가독성·립싱크·반전 크기·자막을 항목별로 확인해 기록한다.

## 승인 → 게시

- 수동 승인 채널: 대장 상태 '검수대기'로 두고 final.mp4·cover.jpg·캡션·검수 요약을 보낸다. "올려"면 '승인'.
- 완전 자동 채널(reels-anime 2026-10-31부터 승인 절차 없음): 자체 점검(qa.py + selfcheck.py + 격자 육안)을 통과하면 '승인'(`approved_by: auto-qa`)으로 바꿔 main에 반영하고 보고만 한다. 사용자가 멈추라고 하면 '보류'.
- `ig-post.yml`이 매일 정해진 시각에 '승인' 중 가장 오래된 1편을 렌더·검수·스테이지·게시하고 '발행완료'로 바꾼다. 하루 1편, 예비 cron 2개.

## 개선 루프 (docs/improvements.md)

주간 리포트(일요일)가 두 가지를 본다. 둘 다 근거(편 id·장면·수치)가 있어야 지침이 된다.

1. **성과**: `data/insights.csv`(24h·7d 조회·도달·저장·공유)로 상위·하위 3편과 차이(유형, 훅 문장, 길이, 연출, 게시 시간).
2. **제작 품질**: 지난주 편을 렌더해 프레임을 직접 보고 `analyze_episode.py` 수치로 문제를 찾는다. 수치가 없어도 이것만으로 지침을 만든다.

자동 반영 범위(사용자 확인 없이 다음 화부터): 훅·반전 연출·장면 수·템포, 구도·카메라·효과·배경·소품, 대본 말투·문장 길이(규칙 안에서), 캡션·주제 해시태그 고르기, 시즌 문서 안 편의 대본 각도.
사용자 확인 필요(제안만): 캐릭터·팔레트·자막 스타일·띠 모양, 줄거리·새 캐릭터, 목소리·속도·음악, 게시 시간·고정 태그, 운영 규칙.
'적용 중' 표는 최대 8개, 효과 없는 것은 '종료' 표로. 매일 제작은 제작 전에 '적용 중'을 읽고 brief.md에 적용한 번호와 확인한 수치를 적는다. 템플릿(`references/templates/improvements.md`)에는 1화 분석에서 나온 기본 지침 6개가 시작값으로 들어 있다.

## 예약 작업 프롬프트 초안

**매일 제작** (제작 시각, 게시 11시간 전쯤): 저장소 받기 → CLAUDE.md·improvements.md 읽기 → 시즌 문서에서 '예정' 가장 앞 편(시트 미승인 캐릭터가 있으면 시트만 만들어 승인 요청 후 멈춤) → `reel/<id>` 브랜치 → brief/script(LEAD 0.4, 마지막 HOLD 1.0)/음성/장면/렌더/qa/육안 검수 → 통과 시 시즌 문서 상태·backlog·posts.json('승인') 갱신 → main 병합 → 보고(final.mp4·cover.jpg·캡션·검수 요약·발음 단어·다음 편 예고).
**주간 리포트** (일요일): 성과 정리 → 제작 품질 분석(렌더·프레임·analyze_episode) → improvements.md 갱신(근거 포함, 범위 구분) → 운영 점검(게시 누락, 토큰 `check`, 용량) → `docs/reports/<YYYY-WW>.md` 커밋 → 요약 보고.
둘 다 "토큰·시크릿 금지, 영상 커밋 금지, 캐릭터·스타일·줄거리 변경은 제안만, 확인 안 된 수치 금지"를 끝에 붙인다.
