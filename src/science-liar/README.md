# 사이언스 라이어 — 원본 소스
완성본은 저장소 맨 위의 `science-liar.html`이고, 이 폴더에서 `python3 build.py`로 만들어요.
- terms.js 단원별 용어판. 중1·중2·현재 중3은 `../catch-science/words.js`를 함께 쓰고(그림용 물건은 SKIP), 2022 개정 중3은 NEW3에 있어요
- game.js 진행 규칙(시간 T, 라이어 첫 순서 확률 FIRST) · student.js 학생 화면 · host.js 선생님 화면과 교실 TV · main.js 첫 화면·방 만들기·체험판
- 캐릭터와 접속은 캐치 사이언스의 avatar.js, db.js를 써요. Firebase도 `catch_science` 규칙을 그대로 쓰고, 방 정보의 `game: 'liar'`로 구분해요
- 역할과 정답은 `me/학생`에만 보내고, 모두가 보는 `pub`, `draw/g`에는 판이 끝나기 전까지 넣지 않아요

made by 한광여중 이상민
