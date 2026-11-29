# NUVIBE FE 배포 가이드

## 현재 배포 정보

| 항목 | 값 |
| --- | --- |
| Production URL | <https://nuvibe-fe.vercel.app> |
| Vercel 프로젝트 | `nuvibe-fe` (team `nuvibe`) |
| Git 저장소 | `nuvibe-catholic/FE` |
| Production Branch | `main` |
| 자동 배포 | `main` push → Production, 그 외 브랜치/PR → Preview |
| 백엔드 | ⚠️ `https://api.nuvibe.site` 운영 종료 (현재 UI만 동작) |

> Vercel 프로젝트 설정: Framework `Vite`, Node.js `22.x`, Install `npm ci`,
> Build `npm run build`, Output `dist`

## 0. 현재 상태 (먼저 읽기)

- 프론트엔드는 **Vercel에 그대로 배포할 수 있습니다.**
- 하지만 프론트엔드가 바라보는 백엔드 `https://api.nuvibe.site` 는 **현재 운영이 종료되어 응답하지 않습니다.**
  - DNS는 다른 서버를 가리키고 있고, TLS 인증서도 도메인과 일치하지 않습니다.
- 따라서 지금 배포하면 **온보딩/로그인 화면까지만** 정상 동작하고, 로그인 이후 기능은 동작하지 않습니다.
- 로그인·아카이브·채팅·알림까지 정상 동작시키려면 **백엔드를 다시 띄우거나 새 백엔드 주소를 연결**해야 합니다.

이 문서는 (1) UI 확인용 배포와 (2) 백엔드 연결 후 정식 배포를 모두 다룹니다.

---

## 1. 준비물

| 항목 | 필요한 이유 |
| --- | --- |
| Vercel 계정 | 프론트엔드 호스팅 |
| Firebase 프로젝트 접근 권한 | 로그인·푸시 알림 설정 값 확인 |
| 동작하는 백엔드 주소 | 로그인 이후 모든 API |
| 백엔드 담당자 | CORS, OAuth redirect URI, FCM 설정 |

---

## 2. 로컬에서 빌드 확인

```bash
npm ci
cp .env.example .env.local   # 값 확인 후 필요하면 수정
npm run build                # tsc -b && vite build
npm run preview              # http://localhost:4173
```

`npm run build` 가 통과하면 Vercel에서도 동일하게 빌드됩니다.

---

## 3. Vercel 배포 (대시보드, 권장)

1. <https://vercel.com/new> 접속 → **Import Git Repository**
2. `nuvibe-catholic/FE` 선택
3. 프로젝트 설정
   - Framework Preset: **Vite**
   - Install Command: `npm ci`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. **Environment Variables** 에 아래 값을 추가 (Production / Preview 모두)
5. **Deploy** 클릭
6. 배포가 끝나면 `https://<프로젝트>.vercel.app` 주소가 발급됩니다.

> `vercel.json` 에 SPA rewrite(`/(.*)` → `/index.html`)가 이미 설정되어 있어 새로고침 404는 발생하지 않습니다.

### 환경 변수

| 이름 | 설명 | 예시 |
| --- | --- | --- |
| `VITE_SERVER_API_URL` | 백엔드 API 주소 | `https://api.example.com` |
| `VITE_FIREBASE_API_KEY` | Firebase 웹 API 키 | `AIza...` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth 도메인 | `nuvibe-web.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase 프로젝트 ID | `nuvibe-web` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage 버킷 | `nuvibe-web.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | FCM sender ID | `125862706035` |
| `VITE_FIREBASE_APP_ID` | Firebase 앱 ID | `1:125862706035:web:...` |
| `VITE_FIREBASE_VAPID_KEY` | 웹 푸시 인증서 키 | `BDOU99-...` |

값은 `.env.example` 에 채워 두었습니다. 새 Firebase 프로젝트를 쓴다면 전부 교체하세요.

> `public/firebase-messaging-sw.js` 에는 Firebase 설정이 **하드코딩**되어 있습니다.
> Firebase 프로젝트를 바꾸면 이 파일도 함께 수정해야 백그라운드 알림이 동작합니다.

---

## 4. Vercel CLI 배포

```bash
npm i -g vercel
vercel login
vercel link          # 반드시 본인 계정의 새 프로젝트로 연결
vercel env add VITE_SERVER_API_URL production
# 나머지 VITE_* 변수도 동일하게 추가
vercel --prod
```

### ⚠️ `.vercel` 폴더 주의

기존 저장소에 커밋되어 있던 `.vercel/project.json` 은 **팀 Vercel 프로젝트(`nuvibe`)에 연결된 정보**입니다.
그대로 `vercel --prod` 를 실행하면 팀 프로젝트를 덮어쓸 수 있으므로, 반드시 `vercel link` 로 본인 프로젝트를 새로 연결하세요.
이번 변경에서 `.vercel` 은 git 추적에서 제외했습니다.

---

## 5. Firebase 설정

1. Firebase 콘솔 → **Authentication → Settings → Authorized domains**
   - `localhost`
   - `*.vercel.app` (또는 실제 배포 도메인)
2. **Cloud Messaging → Web Push certificates** 에서 VAPID 키 확인
3. 새 도메인에서 알림 권한을 요청하므로 **HTTPS 필수** (Vercel은 기본 HTTPS)

---

## 6. 백엔드 담당자에게 요청할 것

프론트만 배포해서는 로그인·API가 동작하지 않습니다. 아래를 백엔드 쪽에 요청하세요.

- [ ] 배포 도메인을 **CORS allowed origin** 에 추가
- [ ] OAuth(Google/Kakao/Naver) **redirect URI** 에 `https://<도메인>/oauth/callback` 추가
- [ ] Firebase 프로젝트/서비스 계정이 프론트와 동일한지 확인
- [ ] 테스트용 계정 또는 시드 데이터 제공

> 운영 DB를 그대로 쓰면 테스트 데이터가 섞일 수 있습니다. 가능하면 테스트용 DB/계정을 사용하세요.

---

## 7. 배포 후 스모크 테스트

- [ ] `/` 온보딩 화면이 뜬다
- [ ] `/login` 진입 및 로그인 성공
- [ ] 홈 피드 로딩
- [ ] 아카이브 보드 생성/조회
- [ ] 퀵드랍 이미지 업로드
- [ ] 태그 상세 진입
- [ ] 트라이브 채팅 전송/수신
- [ ] 알림 권한 허용 후 백그라운드 푸시 수신

---

## 8. 자주 겪는 문제

| 증상 | 원인 / 해결 |
| --- | --- |
| 새로고침하면 404 | `vercel.json` rewrite 확인 |
| 화면이 하얗게 뜸 | 환경 변수 누락. Vercel에서 `VITE_*` 재확인 후 Redeploy |
| 로그인 시 CORS 오류 | 백엔드 allowed origin 에 배포 도메인 추가 |
| OAuth redirect mismatch | 각 provider 콘솔의 redirect URI 수정 |
| 푸시 알림이 안 옴 | HTTPS, VAPID 키, `firebase-messaging-sw.js` 설정 확인 |
| API 404/500 | 백엔드가 살아 있는지, `VITE_SERVER_API_URL` 이 맞는지 확인 |

---

## 9. 참고

- 빌드: `tsc -b && vite build`
- 출력: `dist`
- SPA rewrite: `vercel.json`
- FCM 서비스 워커: `public/firebase-messaging-sw.js`
- API 기본 주소: `src/apis/axios.ts` (`VITE_SERVER_API_URL` 없으면 `https://api.nuvibe.site`)
