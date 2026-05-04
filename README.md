# Text to Markdown 변환기

PDF · Word(.docx) · 텍스트 파일을 마크다운(`.md`)으로 변환해주는 간단한 Flask 웹 앱입니다.
변환 엔진은 Microsoft의 [MarkItDown](https://github.com/microsoft/markitdown) 라이브러리를 사용합니다.

## 주요 기능

- 📄 **파일 업로드**: PDF, DOCX, DOC, TXT, MD 형식 지원 (최대 32MB)
- ✍️ **텍스트 직접 입력**: 텍스트를 붙여넣어 바로 변환
- 📋 **결과 복사** 및 **`.md` 다운로드**
- 🌓 다크 모드 자동 적용 (시스템 설정 따름)
- 🇰🇷 한국어 UI

## 빠른 시작

### 1. 의존성 설치

```bash
pip install -r requirements.txt
```

### 2. 서버 실행

```bash
python app.py
```

브라우저에서 [http://localhost:5000](http://localhost:5000)으로 접속하면 됩니다.

## 프로젝트 구조

```
.
├── app.py              # Flask 백엔드 (변환 라우트)
├── requirements.txt    # Python 의존성
├── templates/
│   └── index.html      # 메인 페이지
├── static/
│   ├── style.css       # 스타일시트
│   └── script.js       # 프론트엔드 로직
└── README.md
```

## API

### `POST /api/convert`

파일 또는 텍스트를 마크다운으로 변환합니다.

| 필드   | 타입   | 설명                                            |
| ------ | ------ | ----------------------------------------------- |
| `file` | File   | 변환할 파일 (PDF / DOCX / DOC / TXT / MD)       |
| `text` | String | `file`이 없을 때 변환할 원문 텍스트             |

**응답**

```json
{
  "markdown": "# 제목\n\n본문...",
  "filename": "document.md"
}
```

### `POST /api/download`

마크다운 텍스트를 `.md` 파일로 다운로드합니다. (프론트엔드에서는 클라이언트 측 Blob 다운로드를 기본으로 사용)

## 기술 스택

- **백엔드**: Python 3.10+, Flask 3
- **변환 엔진**: MarkItDown (PDF · DOCX 지원 포함)
- **프론트엔드**: 순수 HTML / CSS / JavaScript (의존성 없음)

## 라이선스

MIT
