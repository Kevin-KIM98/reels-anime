# 새 채널(새 장르) 시작하기

처음 한 번만 한다. 로그인·권한 허용·Secrets 입력은 사용자가 직접, 나머지는 Claude가 한다.

## 1. 사용자에게 받을 것 (channel.yaml)

`references/templates/channel.yaml`을 복사해 채운다. `TODO`가 남아 있으면 제작을 시작하지 않는다(빈 설정으로 만든 편은 전부 다시 만들게 된다).

| 항목 | 예 | 비고 |
| --- | --- | --- |
| account_handle | @pocket.fantasy | |
| audience | 판타지 이야기를 즐기는 한국 20대 | 자막 말투·주제 선택 기준 |
| topic_scope | 판타지 소설풍 짧은 이야기 / 무협 / 우주 SF / 오피스 일상… | 시즌 문서의 범위 |
| korean_speech_style | 반말 또는 존댓말 | 채널 전체 고정 |
| main_character | 이름, 성격 한 줄, 배경 이야기, 색 2~3개 | 캐릭터 모듈·시트의 출발점 |
| art_style | 두꺼운 외곽선 + 단색 면, 밤하늘 톤… | world.js 팔레트의 기준 |
| voice | kokoro `voice_id`(af_heart 여/am_michael 남 등), `speed`(0.88~0.95) | 샘플 3개를 만들어 고르게 한다 |
| music | none 또는 사용 권리 있는 파일 | API 게시 후엔 음악을 못 붙이므로 영상에 넣어야 한다 |
| schedule | 하루 1편, 21:00 KST | ig-post.yml cron(UTC)도 맞춘다 |
| hashtags.fixed | 3개 | 주제태그 2개는 편마다, 합계 5개 |

고정값: 인스타 릴스, 내레이션 영어, 자막 한국어 번인, 화면 속 글자 영어, 1080×1920 30fps H.264+AAC, 길이 30초(±2초 자동 검수).
다른 언어 조합(예: 한국어 내레이션)도 파이프라인은 같지만 Kokoro 목소리·자막 규칙을 그에 맞게 바꿔야 한다. 플랫폼이 쇼츠·틱톡이면 게시 단계(ig_publish.py)만 다르고 나머지는 같다.

## 2. 저장소 뼈대

```bash
python3 <skill>/scripts/new_channel.py <repo-dir> --stage-host <공개 호스트> --fixed-tags "#태그1,#태그2,#태그3"
```

이 스크립트가 만드는 것: `pipeline/`, `characters/world.js`, `.github/workflows/` 3개 + `render-setup` 액션, `tools/`(ig_publish.py·ig_insights.py·ig_config.json·ig_queue/_log.md), `config/channel.yaml`(TODO), `docs/season-1.md`·`docs/improvements.md`·`CLAUDE.md`(템플릿), `data/posts.json`(`[]`)·`data/insights.csv`(헤더), `ideas/inbox.md`·`ideas/backlog.json`, `episodes/`, `site/`, `.gitignore`.
그다음 직접 할 것:

- **폰트**: `assets/fonts/Pretendard-Bold.otf`, `Pretendard-ExtraBold.otf`(OFL, https://github.com/orioncactus/pretendard 릴리스 zip 안의 otf)와 라이선스 파일. 이미 있는 채널 저장소(reels-anime 등)의 `assets/fonts/`를 복사해도 된다. 렌더 환경과 상관없이 같은 글자가 나오게 저장소에 둔다. `pipeline/scene.css`가 이 경로를 읽는다.
- **Kokoro**: `kokoro-narration` 스킬의 `setup.sh`. 목소리 샘플 3개(여·남·톤 다른 것)를 같은 문장으로 만들어 사용자에게 고르게 한다.
- **인스타**: `instagram-graph-publish` 스킬 1장(계정 연결·토큰)과 2장(저장소에 붙이기). 이 스킬의 `tools/ig_publish.py`는 그 스킬 버전에 `stage/wait/probe/purge/check`가 더해진 것이라 그대로 쓴다. Secrets `IG_ACCESS_TOKEN`, `IG_USER_ID`는 사용자가 넣는다.
- **공개 호스팅**: `site/`를 Cloudflare Pages 등에 연결. ig-post.yml은 `site/`만 담은 고아 커밋을 `ig-stage` 브랜치로 강제 푸시해 미리보기 URL(`https://<stage-host>/ig/<id>/…`)로 공개하고 게시 후 브랜치를 지운다. main에는 영상이 남지 않는다.
- **예약 작업 2개**(Claude 예약 작업, 매일 제작 + 일요일 주간 리포트). 프롬프트 초안은 `references/qa-and-improvements.md` 끝에 있다.

## 3. 캐릭터

`references/characters.md`(계약)와 `references/visual-style.md`(그리는 기준, 8장 '새 장르 적용 순서')대로 메인 캐릭터 모듈과 시트 PNG를 만들어 사용자 승인을 받는다. 처음엔 `assets/characters/lina.example.js`(외곽선 필터 방식)를 복사해 고치는 것이 가장 빠르고, `scripts/pose_grid.js`로 격자를 먼저 본다. 조연은 시즌 문서에 '필요'로 적어 두고 등장 편 전에 미리 만들어 승인받는다.

## 4. 시즌 문서

`references/templates/season.md`를 채운다. 핵심은 **매일 예약 작업이 아무 판단 없이 '예정'인 가장 앞 편을 집어 만들 수 있을 만큼** 한 편의 제목·유형·로그라인·반전·떡밥이 표에 다 있는 것이다.

- 시나리오 유형 6개(장르에 맞게 이름을 바꾼다. 예: 판타지 C코미디·A액션·M미스터리·E감동·T시간반전·D일상수련, 무협이면 D대결·W무공수련·R복수·H인정…)를 정하고, 같은 유형이 이틀 연속 오지 않게 30편을 배열한다. 첫 아크만 자세히 쓰고 나머지를 개요 행으로 두더라도 유형 열은 30편 전부 채우고 연속 중복이 없는지 확인한다(시험 실행에서 개요 행 21·22화가 둘 다 M이었다).
- 아크 4개(7·7·7·7편) + 피날레 2편. 아크마다 새 조연을 1~2명 넣고 '시트 필요'를 표시한다.
- 매 편 마지막 문장은 '한 줄 여운' 또는 다음 편 떡밥. 회수할 떡밥은 "(N화에서 회수)"로 적는다.
- 시즌 전체를 관통하는 카운터(벽의 날짜, 남은 돈, 랭킹 등)가 있으면 편마다 어떻게 변하는지 규칙으로 적는다.
- 상태 값: `예정` → `제작 <episode id>`. 문서 맨 위 상태가 `승인`일 때만 제작에 쓴다(초안으로 만들면 안 된다).

## 5. 첫 편은 손으로

시험 릴스 1편을 4~7장 순서(대본→음성→장면→렌더→검수)로 직접 돌려 사용자가 본 뒤에 예약 작업을 등록한다. 여기서 목소리·자막 크기·캐릭터 비율에 대한 결정이 대부분 나온다.
