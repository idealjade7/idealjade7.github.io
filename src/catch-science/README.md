# 캐치 사이언스 — 원본 소스
완성본은 저장소 맨 위의 `catch-science.html`이고, 이 폴더에서 `python3 build.py`로 만들어요.
- words.js 단원별 제시어(용어|난이도|설명|함께 정답으로 볼 말) · avatar.js 동물 캐릭터 · db.js Firebase와 체험판 저장소
- plaza.js 공터(걷기, 말풍선, 사진) · 자리는 draw/yard, 대화는 feed/yard를 써서 Firebase 규칙은 그대로예요
- scene.js 숲 배경과 협동 목표(나무 자리 AT) · 목표는 game.js의 goal()
- records.js 칭호·아이템·열리는 의상·단원 도장(이 기기에만 저장)
- bgm.js 배경 음악(상황별 편곡표 M, 가락 MAIN·LAST)
- game.js 진행 규칙(힌트 시점 HINT_AT, 점수) · board.js 그림판 · student.js 학생 화면 · host.js 선생님 화면 · main.js 첫 화면·방 만들기·체험판
- Firebase 규칙에 `catch_science` 항목이 있어야 접속돼요(내용은 main.js의 RULE).

made by 한광여중 이상민
- 배경 음악: `bgm.js`에 악보, `lib/catch-science/snd.js`에 악기 소리(FluidR3 GM, Frank Wen, CC BY 3.0 — 출처 표시 필요)
- 그림 한 토막: `선번호|색|굵기|좌표|종류` — 종류는 a 화살표, r 네모, o 동그라미, t 세모, s 별, b 채우기(없으면 선). 채우기는 화면마다 1200×900에서 똑같은 순서로 다시 칠해요
- 자유 모드(`free.js`): 방을 만든 학생 기기가 Game을 돌려요. 방장은 `feed/cap/who`, 이어받기용 진행 상황은 `feed/sav/s`에 두어 규칙을 바꾸지 않아도 돼요. 단어는 `FREE_SRC`, `FREE_SCI`
- 그리는 차례: `G.turn`에 이번 바퀴에 그린 학생을 적어요. 수업은 남은 학생 중 무작위, 자유 모드(`cfg.order`)는 들어온 순서
