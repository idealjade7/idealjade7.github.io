# 타워 오브 사이언스 — 원본 소스

완성본은 저장소 맨 위의 `tower-science.html`이고, 이 폴더는 그걸 만드는 원본입니다.

## 빌드
```
python3 build.py      # template.html + js 파일 → tower-science.html
cp tower-science.html ../../tower-science.html
```

## 파일
- template.html — 화면 틀(HTML·CSS), three.js(jsDelivr) 불러오기
- questions.js — 문제은행 `SCIENCE_QUESTIONS` (중1~3, 1,337문제) · conv.js — 슬롯 수비대 문제은행에서 변환
- music.js — 배경음악(웹 오디오로 직접 연주)
- game.js — 게임 규칙·밸런스(HPG/HPL/HPB, 보스 체력)·퀴즈·카드·상점·로비
- render3d.js — 3D 화면(경기장, 수호탑 5단계, 몬스터, 이펙트, 로비 배경)
- features.js — 과학 폭발, 탑 진화, 각성 컷신, 도감·업적, 순위표(Firebase `tower_ranks`), 전체화면

made by 한광여중 이상민
