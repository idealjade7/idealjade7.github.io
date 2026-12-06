# 과학실 슬롯 수비대 — 원본 소스

완성본은 저장소 맨 위의 `slot-defense.html`이고, 이 폴더는 그걸 만드는 원본입니다.

## 빌드
```
python3 build.py      # template.html + js 파일 → slot-defense.html
cp slot-defense.html ../../slot-defense.html
```

## 파일
- template.html — 화면 틀(HTML·CSS)
- data.js — 문제은행 · sprites.js / art.js — 도트 캐릭터·그림
- tier.js — 원소·천체 티어제
- g1.js — 밸런스 상수(골드, 웨이브 체력, 보스, 시너지, 보너스 카드, 연구소)
- g2.js — 전투(도발·힐·보스 패턴·웨이브 종료)
- bg.js — 챕터별 인게임 배경 · lobbybg.js — 로비 배경
- g3.js — 그리기(유닛, 슬롯 잭팟 라인, 툴팁)
- g4.js — UI·퀴즈 보상·티어 기준·기록 저장(Firebase)
- sim.js / tune.py — 정답률별 클리어율 시뮬레이션 (`python3 tune.py "" 12`)
- t_err.py — 빌드본 오류 검사

made by 한광여중 이상민
