// =========================
// KONFIGURASI GOOGLE SHEETS
// =========================
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzE0vAWlob2Xkg-QGEF951KxK-izEDtABUFqeZKCnyVwhc2URSkB8B8x_1SOyMsXZ6ltQ/exec";

// =========================
// Data UKM/Organisasi
// =========================
const ukmData = [
  {
    id: "ukm-keilmuan-1",
    name: "Komunitas Keilmuan FMIPA",
    category: "Keilmuan",
    short: "Diskusi ilmiah, kelas bareng, dan project akademik lintas minat.",
    activities: [
      "Study group mingguan",
      "Kelas persiapan lomba",
      "Mini riset & presentasi",
    ],
    contact: { ig: "@contoh_keilmuan", wa: "08xxxxxxxxxx" },
  },
  {
    id: "ukm-seni-1",
    name: "Komunitas Kreatif & Seni",
    category: "Seni",
    short: "Ruang ekspresi: desain, foto/video, dan event kreatif kampus.",
    activities: [
      "Workshop desain",
      "Dokumentasi event",
      "Proyek konten kreatif",
    ],
    contact: { ig: "@contoh_seni", wa: "08xxxxxxxxxx" },
  },
  {
    id: "ukm-olahraga-1",
    name: "Komunitas Olahraga",
    category: "Olahraga",
    short: "Latihan rutin, sparing, dan turnamen internal/eksternal.",
    activities: ["Latihan rutin", "Sparing partner", "Turnamen kampus"],
    contact: { ig: "@contoh_olahraga", wa: "08xxxxxxxxxx" },
  },
  {
    id: "ukm-sosial-1",
    name: "Komunitas Sosial & Pengabdian",
    category: "Sosial",
    short: "Aksi sosial, volunteer, dan pengabdian masyarakat berbasis sains.",
    activities: ["Bakti sosial", "Volunteer mengajar", "Program lingkungan"],
    contact: { ig: "@contoh_sosial", wa: "08xxxxxxxxxx" },
  },
  {
    id: "ukm-kepanitiaan-1",
    name: "Organisasi Kepanitiaan Event",
    category: "Kepanitiaan",
    short:
      "Belajar manajemen event: sponsorship, publikasi, dan produksi acara.",
    activities: ["Panitia event fakultas", "Sponsorship", "Publikasi & media"],
    contact: { ig: "@contoh_event", wa: "08xxxxxxxxxx" },
  },
];

// =========================
// Utilities
// =========================
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatCategory(cat) {
  const map = {
    Keilmuan: "📚 Keilmuan",
    Seni: "🎨 Seni",
    Olahraga: "🏃 Olahraga",
    Sosial: "🤲 Sosial",
    Kepanitiaan: "🎫 Kepanitiaan",
  };
  return map[cat] || cat;
}

// =========================
// Render UKM Cards + Dropdown
// =========================
const ukmGrid = $("#ukmGrid");
const ukmChoice = $("#ukmChoice");
const searchUkm = $("#searchUkm");

let activeFilter = "all";

function renderUkmList() {
  // Ambil query pencarian
  const q = (searchUkm?.value || "").trim().toLowerCase();

  // Filter data berdasarkan Kategori & Pencarian
  const filtered = ukmData.filter((item) => {
    const matchesFilter =
      activeFilter === "all" || item.category === activeFilter;
    const hay = `${item.name} ${item.category} ${item.short} ${(
      item.activities || []
    ).join(" ")}`.toLowerCase();
    const matchesQuery = !q || hay.includes(q);
    return matchesFilter && matchesQuery;
  });

  if (!ukmGrid) return;

  // Generate HTML
  ukmGrid.innerHTML = filtered
    .map((item) => {
      const activities = (item.activities || []).slice(0, 3);
      const meta1 = `${activities.length} kegiatan`;
      const meta2 = item.contact?.ig
        ? `IG: ${item.contact.ig}`
        : "Kontak tersedia";

      // PENTING: Wrapper 'col-md-6 col-lg-4' agar sesuai dengan 'row' di HTML
      return `
      <div class="col-md-6 col-lg-4 d-flex">
        <article class="ukmCard w-100 reveal" data-id="${escapeHtml(
          item.id
        )}" tabindex="0" role="button" aria-expanded="false">
          <div class="ukmCard__top">
            <div>
              <div class="ukmTitle">${escapeHtml(item.name)}</div>
            </div>
            <div class="ukmTag">${escapeHtml(
              formatCategory(item.category)
            )}</div>
          </div>

          <div class="ukmCard__mid">
            <p class="ukmDesc">${escapeHtml(item.short)}</p>

            <div class="ukmMeta">
              <span class="metaPill">${escapeHtml(meta1)}</span>
              <span class="metaPill">${escapeHtml(meta2)}</span>
            </div>
          </div>

          <div class="ukmCard__details" aria-hidden="true">
            <div class="detailsInner">
              <strong>Kegiatan utama:</strong>
              <ul>
                ${activities.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}
              </ul>
              <a href="#register" data-pick="${escapeHtml(
                item.id
              )}">Daftar ke UKM ini →</a>
            </div>
          </div>
        </article>
      </div>
    `;
    })
    .join("");

  // Pasang event listener untuk klik kartu & animasi reveal
  attachCardToggles();
  observeReveals();
}

function populateDropdown() {
  if (!ukmChoice) return;
  // Reset opsi
  ukmChoice.innerHTML = `
    <option value="" selected disabled>Pilih UKM/Organisasi</option>
    ${ukmData
      .map(
        (u) =>
          `<option value="${escapeHtml(u.id)}">${escapeHtml(
            u.name
          )} — ${escapeHtml(u.category)}</option>`
      )
      .join("")}
  `;
}

// Logika Buka/Tutup Kartu
function attachCardToggles() {
  $$(".ukmCard", ukmGrid).forEach((card) => {
    const toggle = () => {
      const isOpen = card.classList.toggle("is-open");
      card.setAttribute("aria-expanded", String(isOpen));
      const details = $(".ukmCard__details", card);
      if (details) {
        details.setAttribute("aria-hidden", String(!isOpen));
      }
    };

    card.addEventListener("click", (e) => {
      // Jika yang diklik adalah link "Daftar", jangan toggle kartu, tapi scroll ke form
      const a = e.target.closest("a[data-pick]");
      if (a) {
        const pickId = a.getAttribute("data-pick");
        if (ukmChoice) ukmChoice.value = pickId;
        return;
      }
      toggle();
    });

    // Aksesibilitas Keyboard (Enter/Space)
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });
}

// =========================
// Filter & Search Logic
// =========================
function setupFilters() {
  // Tombol Kategori
  $$(".chipBtn").forEach((btn) => {
    btn.addEventListener("click", () => {
      // Hapus kelas aktif dari semua tombol
      $$(".chipBtn").forEach((b) => b.classList.remove("is-active"));
      // Tambah kelas aktif ke tombol yang diklik
      btn.classList.add("is-active");

      // Update state filter & render ulang
      activeFilter = btn.getAttribute("data-filter") || "all";
      renderUkmList();
    });
  });

  // Input Pencarian
  if (searchUkm) {
    searchUkm.addEventListener("input", () => renderUkmList());
  }
}

// =========================
// Mobile Navigation (Burger Menu)
// =========================
function setupMobileNav() {
  const burger = $("#burger");
  const nav = $("#nav");
  if (!burger || !nav) return;

  burger.addEventListener("click", () => {
    const isExp = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", String(!isExp));
    nav.classList.toggle("is-active");
  });

  // Tutup menu jika link diklik
  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      burger.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-active");
    }
  });
}

// =========================
// Form Submit Logic (SUDAH DIPERBARUI)
// =========================
function setupForm() {
  const form = document.forms["submit-to-google-sheet"];
  if (!form) return;

  const btnDemo = $("#btnDemo");
  const submitBtn = $("button[type='submit']", form);

  // Handle Real Submit
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (submitBtn) {
      submitBtn.innerHTML = "Mengirim...";
      submitBtn.disabled = true;
    }

    // PENGIRIMAN ASLI KE GOOGLE APPS SCRIPT
    fetch(SCRIPT_URL, { method: "POST", body: new FormData(form) })
      .then((response) => {
        showToast("✅ Berhasil! Pendaftaran terkirim.", true);
        form.reset();

        if ($("#ukmChoice")) $("#ukmChoice").value = "";

        if (submitBtn) {
          submitBtn.innerHTML = "Kirim Pendaftaran";
          submitBtn.disabled = false;
        }
      })
      .catch((error) => {
        showToast("❌ Gagal mengirim! Periksa koneksi internet.", false);
        console.error("Error!", error.message);

        if (submitBtn) {
          submitBtn.innerHTML = "Kirim Pendaftaran";
          submitBtn.disabled = false;
        }
      });
  });

  // Handle Tombol Demo
  btnDemo?.addEventListener("click", () => {
    $("#fullName").value = "Budi Santoso";
    $("#nim").value = "23523123";
    $("#email").value = "budi@students.uii.ac.id";
    $("#phone").value = "08123456789";
    $("#program").value = "Statistika"; // Sesuai value di <option>
    if ($("#ukmChoice")) $("#ukmChoice").value = ukmData[0]?.id || "";
    $("#reason").value =
      "Saya ingin mengembangkan soft skill dan menambah relasi di kampus.";
    $("#agree").checked = true;
    showToast("Data demo terisi. Klik tombol Kirim untuk mencoba.");
  });
}

// =========================
// Animations & Toast
// =========================
function observeReveals() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
        }
      });
    },
    { threshold: 0.1 }
  );

  $$(".reveal").forEach((el) => observer.observe(el));
}

function showToast(msg, success = true) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.style.background = success ? "#10b981" : "#ef4444";
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// Set Tahun Copyright Otomatis
const yearSpan = document.getElementById("year");
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

// =========================
// Inisialisasi Saat Load
// =========================
document.addEventListener("DOMContentLoaded", () => {
  setupMobileNav();
  populateDropdown();
  renderUkmList();
  setupFilters();
  setupForm();
  observeReveals();
});
