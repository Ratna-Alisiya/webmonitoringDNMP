/* -----------------------------------------------------------
   SISTEM SCAN TTI — 1 STATUS SAJA (MASIH LAYAK)
------------------------------------------------------------ */

const FIXED_QUALITY = "Masih Layak";
const FIXED_PRICE = 15000;

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const resultDiv = document.getElementById("result");
const historyTable = document.getElementById("historyTable").querySelector("tbody");
const cameraSelect = document.getElementById("cameraSelect");

let historyData = JSON.parse(localStorage.getItem("scanHistory")) || [];

async function startCamera(facingMode = "environment") {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode } });
  video.srcObject = stream;
}
startCamera();

cameraSelect.addEventListener("change", e => startCamera(e.target.value));

function scanColor() {
  const w = video.videoWidth;
  const h = video.videoHeight;

  canvas.width = w;
  canvas.height = h;

  ctx.drawImage(video, 0, 0, w, h);

  const size = 100;
  const x = w / 2 - size / 2;
  const y = h / 2 - size / 2;

  const data = ctx.getImageData(x, y, size, size).data;

  let r = 0, g = 0, b = 0, count = 0;

  for (let i = 0; i < data.length; i += 4) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    count++;
  }

  return {
    r: Math.round(r / count),
    g: Math.round(g / count),
    b: Math.round(b / count)
  };
}

document.getElementById("scanBtn").addEventListener("click", () => {
  const rgb = scanColor();

  resultDiv.innerHTML = `
    <h3>Hasil Scan</h3>
    <p>Kategori: <strong>${FIXED_QUALITY}</strong></p>
    <p>Harga: <strong>Rp ${FIXED_PRICE.toLocaleString()}</strong></p>
    <p>RGB Terbaca: (${rgb.r}, ${rgb.g}, ${rgb.b})</p>
  `;

  const record = {
    time: new Date().toLocaleString(),
    rgb: `(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    quality: FIXED_QUALITY,
    price: FIXED_PRICE
  };

  historyData.push(record);
  localStorage.setItem("scanHistory", JSON.stringify(historyData));
  renderHistory();
});

function renderHistory() {
  historyTable.innerHTML = "";
  historyData.forEach(item => {
    historyTable.innerHTML += `
      <tr>
        <td>${item.time}</td>
        <td>${item.rgb}</td>
        <td>${item.quality}</td>
        <td>Rp ${item.price.toLocaleString()}</td>
      </tr>
    `;
  });
}
renderHistory();
