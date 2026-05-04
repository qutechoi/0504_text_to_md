import io
import os
import re
import tempfile
from pathlib import Path

from flask import Flask, jsonify, render_template, request, send_file
from markitdown import MarkItDown
from werkzeug.utils import secure_filename

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt", ".md"}
MAX_CONTENT_LENGTH = 32 * 1024 * 1024  # 32 MB

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = MAX_CONTENT_LENGTH

_md_converter = MarkItDown()


def _safe_stem(filename: str) -> str:
    stem = Path(secure_filename(filename or "document")).stem or "document"
    return stem


def _convert_file_to_markdown(file_storage) -> tuple[str, str]:
    original_name = file_storage.filename or "document"
    suffix = Path(original_name).suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise ValueError(f"지원하지 않는 파일 형식입니다: {suffix or '(없음)'}")

    if suffix in {".txt", ".md"}:
        raw = file_storage.read()
        text = raw.decode("utf-8", errors="replace")
        return text, _safe_stem(original_name)

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        file_storage.save(tmp.name)
        tmp_path = tmp.name
    try:
        result = _md_converter.convert(tmp_path)
        return result.text_content or "", _safe_stem(original_name)
    finally:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass


def _normalize_markdown(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip() + "\n"


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/api/convert")
def convert():
    try:
        if "file" in request.files and request.files["file"].filename:
            markdown, stem = _convert_file_to_markdown(request.files["file"])
        else:
            payload = request.form.get("text", "")
            if not payload.strip():
                return jsonify({"error": "변환할 파일이나 텍스트를 입력하세요."}), 400
            markdown = payload
            stem = "document"

        markdown = _normalize_markdown(markdown)
        return jsonify({"markdown": markdown, "filename": f"{stem}.md"})
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:  # noqa: BLE001
        app.logger.exception("conversion failed")
        return jsonify({"error": f"변환 중 오류가 발생했습니다: {exc}"}), 500


@app.post("/api/download")
def download():
    markdown = request.form.get("markdown", "")
    filename = request.form.get("filename") or "document.md"
    filename = secure_filename(filename) or "document.md"
    if not filename.endswith(".md"):
        filename = f"{Path(filename).stem}.md"
    buffer = io.BytesIO(markdown.encode("utf-8"))
    return send_file(
        buffer,
        as_attachment=True,
        download_name=filename,
        mimetype="text/markdown; charset=utf-8",
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
