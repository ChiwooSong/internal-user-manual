# internal-user-manual

사내 웹 시스템의 **소스코드와 실제 화면을 대조하여, 화면 캡처가 포함된 사용자 매뉴얼을 만드는 Claude Code 스킬**입니다. 기본 안내 언어는 한국어입니다.

소스 분석 → 역할별 업무 확인 → playwright-cli로 실제 조작·촬영 → 사용자 매뉴얼과 검증 기록 작성.

이 npm 패키지는 스킬 파일을 설치하는 도구입니다. 매뉴얼 생성은 설치 후 Claude Code에서 실행합니다. 서비스 소스코드, 계정, 사내 데이터는 패키지에 포함하지 않습니다.

## Windows에서 시작하기

Node.js 20 이상, npm, Claude Code, 사내 서비스에 접근 가능한 PC가 필요합니다. 아래 명령은 PowerShell 기준이며 `npm.cmd`, `npx.cmd`를 사용해 PowerShell 스크립트 실행 정책과의 충돌을 피합니다.

### 1. 매뉴얼 스킬 설치

```powershell
npm.cmd install -g @woody_s/internal-user-manual
internal-user-manual.cmd install --global
```

현재 Windows 사용자의 `%USERPROFILE%\.claude\skills\internal-user-manual`에 설치됩니다. npm 전역 설치만으로는 스킬을 복사하지 않습니다. 두 번째 명령까지 실행하세요.

특정 프로젝트에서만 사용하려면:

```powershell
npx.cmd --yes @woody_s/internal-user-manual install --project "C:\work\my-service"
```

프로젝트 폴더는 먼저 존재해야 합니다. 설치 대상은 해당 폴더의 `.claude/skills/internal-user-manual`입니다.

### 2. playwright-cli와 공식 스킬 설치

```powershell
npm.cmd install -g @playwright/cli
playwright-cli.cmd install --skills --global
playwright-cli.cmd --version
```

프로젝트 설치를 원하면 해당 프로젝트에서 `playwright-cli.cmd install --skills`를 실행합니다. 브라우저 실행 파일이 없으면 설치된 CLI의 `--help`와 오류 안내에 따라 준비합니다. 회사에서 지정한 버전·사내 npm 레지스트리가 있다면 해당 정책을 적용하세요.

이 패키지는 playwright-cli, 브라우저, Claude Code를 자동 설치하지 않습니다. [Microsoft 공식 설치 안내](https://github.com/microsoft/playwright-cli)를 참고하세요.

### 3. Claude Code에서 실행

대상 서비스 프로젝트에서 Claude Code를 시작하고 아래처럼 요청합니다. 이미 열려 있던 세션에서 스킬이 보이지 않으면 새 세션을 시작합니다.

```text
/internal-user-manual

목적: 신규 입사자 교육
소스코드: C:/work/my-service
서비스 주소: http://localhost:3000
환경: 테스트 서버, 외부 알림 비활성화
대상 사용자: 일반 직원과 결재자
범위: 신청서 작성, 첨부, 제출, 반려 후 재신청, 처리 현황 조회
허용 범위: 전용 테스트 계정과 샘플 데이터로 생성·수정·제출·반려 가능
출력: 한국어 Markdown과 화면 캡처
```

SSO·MFA는 사용자가 직접 로그인해야 할 수 있습니다. 비밀번호나 토큰은 요청문에 넣지 마세요. 실제 서비스의 데이터 변경은 요청에서 허용된 범위만 수행하도록 스킬에 명시되어 있습니다.

## 결과물

기본 출력 위치는 대상 프로젝트의 `docs/user-manual/`입니다.

```text
docs/user-manual/
  manual.md
  images/
  verification/
    coverage.md
    issues.md
```

본문에는 목적, 역할, 메뉴 경로, 실행 단계, 필수 입력, 완료 확인, 문제 해결을 담습니다. 코드에서만 확인한 기능과 실제 화면에서 검증한 기능을 구분합니다. 사용자 배포물에는 검수한 본문·이미지만 포함하고, 작성자용 근거는 별도로 관리합니다.

HTML·Word·PDF도 요청할 수 있지만 해당 작성/변환 도구가 실행 환경에 있어야 합니다. 접속이 불가능하면 소스 기반 초안과 미확인 목록을 작성하며, 화면 검증 완료로 표현하지 않습니다.

## 업데이트와 상태 확인

```powershell
npm.cmd install -g @woody_s/internal-user-manual@latest
internal-user-manual.cmd install --global
internal-user-manual.cmd status --global
```

기존 스킬이 패키지와 다르면 덮어쓰기를 중단합니다. 수정 내용을 검토한 후 교체하려면:

```powershell
internal-user-manual.cmd install --global --force
```

기존 폴더 전체를 `.claude/skill-backups/`에 백업한 후 새 파일을 설치합니다. 백업 경로는 명령 결과에 표시됩니다. 프로젝트 설치도 같은 옵션을 사용할 수 있습니다. 복원할 때는 Claude Code를 닫고 현재 스킬을 별도 보관한 뒤 해당 백업 폴더를 원래 `skills/internal-user-manual` 위치로 복사하세요.

`status`는 스킬 파일의 일치 여부와 표준 위치의 playwright-cli 스킬 파일 존재를 확인합니다. 브라우저 실행, 로그인, 서비스 연결까지 검증하는 명령은 아닙니다. 설치 경로의 심볼릭 링크·Windows junction은 지원하지 않습니다.

## 사내망과 오프라인 반입

인터넷 가능한 승인된 PC에서 고정 버전의 패키지를 받습니다.

```powershell
npm.cmd pack @woody_s/internal-user-manual@1.0.0
```

생성된 `.tgz`를 사내 정책에 따라 반입한 뒤:

```powershell
npm.cmd install -g .\woody_s-internal-user-manual-1.0.0.tgz --offline --ignore-scripts --no-audit --no-fund
internal-user-manual.cmd install --global
```

이 패키지는 런타임 npm 의존성이 없고, 설치 CLI는 네트워크에 접속하지 않습니다. playwright-cli의 의존 패키지·브라우저와 Claude Code 인증/서비스 연결은 별도로 준비해야 합니다. 이 `.tgz` 하나로 모든 도구가 폐쇄망에서 동작한다는 의미는 아닙니다. 소스·화면의 AI 처리 범위는 회사에서 승인한 Claude Code 설정을 따르세요.

## 개발과 검증 범위

```text
npm ci --ignore-scripts
npm test
npm pack --dry-run
```

테스트는 설치, 한글/공백 경로, 재설치, 덮어쓰기 방지, 백업, 링크 경로 거부를 검증합니다. CI는 Windows·macOS·Linux의 Node.js 20·22·24를 대상으로 합니다. 실제 사내 서비스에서 Claude가 매뉴얼을 끝까지 생성하는 평가는 별도이며, 패키지 테스트 통과가 해당 평가를 의미하지 않습니다.

## 라이선스와 관련 프로젝트

MIT. 이 패키지의 설치 도구와 매뉴얼 스킬에 적용합니다. 별도로 설치하는 Playwright와 Claude Code에는 각 프로젝트의 라이선스·이용 조건이 적용됩니다.

- [소스 저장소](https://github.com/ChiwooSong/internal-user-manual)
- [npm 패키지](https://www.npmjs.com/package/@woody_s/internal-user-manual)
- [Claude Code 스킬 안내](https://code.claude.com/docs/en/skills)
- [playwright-cli](https://github.com/microsoft/playwright-cli)
