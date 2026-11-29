# Spain & Portugal

[![CI](https://github.com/gardenee/spain-portugal/actions/workflows/ci.yml/badge.svg)](https://github.com/gardenee/spain-portugal/actions/workflows/ci.yml)

스페인, 포르투갈 신혼여행에서 쓰는 여행 허브 웹앱이에요. 예약, 일정, 할 일, 지도, 가계부, 러닝 코스, 음식을 한곳에서 보고, 둘이 같은 내용을 함께 고쳐요. 폰에 설치해서 오프라인으로도 써요.

## 실행

```bash
npm install
cp .env.example .env.local   # 값을 채워요
npm run dev
```

`.env.local`은 git에 올라가지 않아요. 모든 값은 비워 둬도 돌아가요.

| 변수 | 없을 때 |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | 이 기기에만 저장해요 |
| `VITE_GOOGLE_MAPS_API_KEY` | OpenStreetMap 지도를 써요 |
| `VITE_PASSENGERS` | 탑승객 이름 칸이 비어요 |

Supabase 테이블과 사진 저장소는 `supabase/migrations`에 있어요.

## 기술

Vite, React, TypeScript, Tailwind CSS, Supabase, Google Maps, vite-plugin-pwa

`design/` 폴더에는 디자인 시스템과 화면 시안이 HTML로 들어 있어요.
