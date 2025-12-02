document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("copyBtn");
  const link = document.getElementById("messageLink");
  const status = document.getElementById("copyStatus");

  if (!btn || !link) return;

  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(link.textContent);
      if (status) {
        status.textContent = "Copied ✓";
        status.style.display = "block";
        setTimeout(() => status.style.display = "none", 2000);
      }
    } catch (err) {
      console.error(err);
    }
  });
});