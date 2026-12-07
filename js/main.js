document.addEventListener("DOMContentLoaded", () => {
  if (CONFIG.nombreBebe) {
    document.getElementById("titulo").textContent =
      `Bautismo & 1er Cumpleaños de ${CONFIG.nombreBebe}`;
  }
});
