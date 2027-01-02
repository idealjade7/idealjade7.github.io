# 세균 대침공 2 - 내성균의 역습 (원본 소스)

완성본은 저장소 맨 위의 `germ-invasion-2.html`이고, 이 폴더는 그걸 만드는 원본입니다.

- 빌드: `python3 build.py`
- template.html: 화면 틀(HTML·CSS)
- questions.json: 문제은행(학년 → 단원·문제). 중3을 2022 개정으로 바꿀 때 "3"만 갈아 끼우면 됩니다
- engine.js: 1편 엔진(이동, 무기, 퀴즈, 저장, 순위표)
- rules.js: 2편 규칙. 내성(RES), 변이균, 장 이동, 반 레이드(RAID), 난이도 손잡이(STAGES의 hp, MOBHP, BOSSHP)
- bio.js: 몹·보스·배경 그림 / story.js: 음악, 이야기 영상, 로비 / boot.js: 시작
- sim.py, sim.js: 정답률별 클리어율 자동 시험. 예) `python3 sim.py 42 v2 1,.9,.8,.6 smart,never`

Firebase 경로: 순위표 `germ2_ranks`, 반 레이드 `germ2_raid/{연도-W주차}` (규칙을 게시해야 저장돼요)

made by 한광여중 이상민

## 추가한 것 (2027. 1. 2.)
- weapons.js: 무기 9종과 모든 무기 효과(전자 궤도·테슬라 번개·물로켓은 1편 무기를 되살림). 세기 손잡이는 WPOW. 빛은 glow()로 미리 그린 그림을 겹침.
- bossfx.js: 보스별 고유 기술(SIG 표), 위험 지대 움직임과 그리기.
- music2.js: 장별 보스 음악 3곡 + 최종 보스·레이드 음악.
- rules.js passiveOk(): 무기 5개가 차면 없는 무기의 짝 보조 도구는 새로 나오지 않음(가진 것은 계속 올릴 수 있음). BASIC: 이속·체력·자석은 칸을 차지하지 않고 보스 2마리마다 골라 올림(openBasic). wState()/needSwap(): '안 통함' 표시와 추천 무기.
- extra.js: 무기 조합 반응 12가지(REACT, 세기는 RPOW), 오늘의 변이 7가지(DAILY, 순위 경로 germ2_daily/날짜), 숨은 보스 루카(HID: 정답률 90% 이상·10문제 이상 클리어), 칭호 16개(TITLES, 기기 저장 germ2-stats).
- ending.js: 엔딩 영상 13장면(마무리 → 축하 → 3편 예고).
- 난이도(자동 플레이 60판씩): 정답률 100/90/80/70% → 클리어 50/45/30/25%. 숨은 보스는 약 절반 승리.
- audio2.js: 녹음된 배경음악 재생기. 저장소 맨 위 `bgm/germ2-*.mp3` 13곡을 필요할 때 받아 돌리고, 못 받으면 8비트 음악으로 대신함. 곡 길이는 BGMF.
- bgm/: 곡을 만드는 파이썬(numpy·scipy·numba·pyloudnorm). `python3 tracks.py ABCD`, `python3 tracks2.py Lobby Boss1 …` → wav → `ffmpeg -b:a 128k`.
- 보스 세기: rules.js `BOSSX`(체력 배율은 정답률과 무관, 정답률이 높으면 공격력 accMul로 더 빨리 잡음. minT는 최소 전투 시간, mob은 보스전 중 일반 세균 비율). 일반 세균 피해는 `MOBDMG`.
- 균형 재기: `python3 simbal.py 66 1,.9,.8,.6`(클리어율·보스별 시간·지는 이유). 정답률 100/90/80/60% 클리어 34/37/30/16%(2027. 1. 2.).
- bossfx.js safeTop(): 안전 구역·파동 빈틈을 모든 효과 위에 하늘색으로 그림.
- extra.js RUNLOG: 최근 30판 기록(localStorage `germ2-runs`, 첫 화면 칭호·조합 도감에서 보기).
- story.js PV/pvFrame(): 로비 시작 무기 미리보기(진화 전 Lv.1·Lv.5). 실제 update()/draw()를 작은 캔버스에서 돌림.
- 이속·체력·자석은 보스 보상 카드에서 빼고 2마리마다 "추가 보너스"로 따로 줌. 잡몹 탄은 쏜 몹이 죽으면 사라짐(ebullets.src).
- 무기 사거리: weapons.js REACH(내 둘레 가로 470·세로 325) 밖의 세균은 어떤 무기에도 맞지 않음. 파지는 둘레 약 340 안의 세균만 쫓음.
- 보스의 순간이동·땅굴은 돌진으로 바꿈(DASHN: 연속 횟수, TIRED: 돌진 뒤 지친 시간과 추가 피해).

- 주력 배율 RES.main 2.65, 중후반 세균 체력 LATE(2분 30초~8분, +50%), 원심분리기 당기는 힘 PULL, 루카 체력 HID.hp 8.5. 잡몹 탄은 쏜 몹이 죽어도 남음(위의 탄 삭제 항목은 되돌림).
- 루카에게 지면 ending.js의 lost 분기: 제로 장면 대신 루카가 3편을 암시하는 말을 남기고, 결과 화면에 남은 체력을 보여 줌. 이기면 "👑 루카 격파!".
