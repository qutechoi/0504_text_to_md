(function () {
  const tabs = document.querySelectorAll(".tab");
  const panels = document.querySelectorAll(".tab-panel");
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  const fileName = document.getElementById("file-name");
  const textInput = document.getElementById("text-input");
  const convertBtn = document.getElementById("convert-btn");
  const resetBtn = document.getElementById("reset-btn");
  const statusEl = document.getElementById("status");
  const resultCard = document.getElementById("result-card");
  const resultOutput = document.getElementById("result-output");
  const copyBtn = document.getElementById("copy-btn");
  const downloadBtn = document.getElementById("download-btn");

  let currentMode = "file";
  let selectedFile = null;
  let resultFilename = "document.md";

  function setStatus(message, type) {
    if (!message) {
      statusEl.hidden = true;
      statusEl.textContent = "";
      statusEl.className = "status";
      return;
    }
    statusEl.hidden = false;
    statusEl.textContent = message;
    statusEl.className = `status ${type || "info"}`;
  }

  function switchTab(mode) {
    currentMode = mode;
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== mode;
    });
    setStatus("");
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => switchTab(tab.dataset.tab));
  });

  function setSelectedFile(file) {
    selectedFile = file;
    if (file) {
      fileName.hidden = false;
      fileName.textContent = `선택됨: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    } else {
      fileName.hidden = true;
      fileName.textContent = "";
    }
  }

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    setSelectedFile(file || null);
  });

  ["dragenter", "dragover"].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add("dragover");
    });
  });
  ["dragleave", "drop"].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove("dragover");
    });
  });
  dropzone.addEventListener("drop", (e) => {
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) {
      const dt = new DataTransfer();
      dt.items.add(file);
      fileInput.files = dt.files;
      setSelectedFile(file);
    }
  });

  async function convert() {
    setStatus("");
    const formData = new FormData();
    if (currentMode === "file") {
      if (!selectedFile) {
        setStatus("파일을 먼저 선택하세요.", "error");
        return;
      }
      formData.append("file", selectedFile);
    } else {
      const text = textInput.value;
      if (!text.trim()) {
        setStatus("변환할 텍스트를 입력하세요.", "error");
        return;
      }
      formData.append("text", text);
    }

    convertBtn.disabled = true;
    setStatus("변환 중입니다...", "info");
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "변환에 실패했습니다.");
      }
      resultOutput.value = data.markdown;
      resultFilename = data.filename || "document.md";
      resultCard.hidden = false;
      setStatus("변환이 완료되었습니다.", "success");
      resultCard.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setStatus(err.message, "error");
    } finally {
      convertBtn.disabled = false;
    }
  }

  function reset() {
    fileInput.value = "";
    setSelectedFile(null);
    textInput.value = "";
    resultOutput.value = "";
    resultCard.hidden = true;
    setStatus("");
  }

  async function copyResult() {
    const text = resultOutput.value;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setStatus("클립보드에 복사되었습니다.", "success");
    } catch {
      resultOutput.select();
      document.execCommand("copy");
      setStatus("클립보드에 복사되었습니다.", "success");
    }
  }

  function downloadResult() {
    const text = resultOutput.value;
    if (!text) return;
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = resultFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  convertBtn.addEventListener("click", convert);
  resetBtn.addEventListener("click", reset);
  copyBtn.addEventListener("click", copyResult);
  downloadBtn.addEventListener("click", downloadResult);
})();
