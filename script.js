document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEYS = {
    experiences: "andaru_portfolio_experiences",
    certificates: "andaru_portfolio_certificates",
  };

  // Mobile Navigation Toggle
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Interactive Project Filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");

      const filter = btn.dataset.filter;

      projectCards.forEach((card) => {
        if (filter === "all" || card.dataset.category === filter) {
          card.classList.remove("hidden");
        } else {
          card.classList.add("hidden");
        }
      });
    });
  });

  // Toast Notification
  const toast = document.getElementById("toast");
  let toastTimer;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2400);
  };

  // One-click Copy to Clipboard
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        const tempInput = document.createElement("input");
        tempInput.value = value;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showToast(`Copied: ${value}`);
      }
    });
  });

  // Auto-update footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Modal Helpers
  const openModal = (modalId) => {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = (modalId) => {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = true;
    const anyOpen = Array.from(document.querySelectorAll(".modal-overlay")).some(
      (m) => !m.hidden
    );
    if (!anyOpen) {
      document.body.style.overflow = "";
    }
  };

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });

  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        closeModal(overlay.id);
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay:not([hidden])").forEach((m) => {
        closeModal(m.id);
      });
    }
  });

  // Lightbox Helper
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");

  const openLightbox = (src, caption) => {
    if (!lightboxImg || !lightboxCaption) return;
    lightboxImg.src = src;
    lightboxCaption.textContent = caption || "";
    openModal("lightboxModal");
  };

  // Image Upload & Compression Helper
  const compressImageFile = (file, maxSize = 1200, quality = 0.82) =>
    new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("Please select a valid image file."));
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read image file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image data."));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxSize || height > maxSize) {
            const ratio = Math.min(maxSize / width, maxSize / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  const setupUploadControl = (prefix) => {
    const input = document.getElementById(`${prefix}Image`);
    const box = document.getElementById(`${prefix}UploadBox`);
    const placeholder = document.getElementById(`${prefix}UploadPlaceholder`);
    const preview = document.getElementById(`${prefix}UploadPreview`);
    const previewImg = document.getElementById(`${prefix}PreviewImg`);
    let currentDataUrl = "";

    const setImage = (dataUrl) => {
      currentDataUrl = dataUrl;
      if (dataUrl) {
        previewImg.src = dataUrl;
        placeholder.hidden = true;
        preview.hidden = false;
      } else {
        previewImg.removeAttribute("src");
        placeholder.hidden = false;
        preview.hidden = true;
        if (input) input.value = "";
      }
    };

    const handleFile = async (file) => {
      if (!file) return;
      try {
        const compressed = await compressImageFile(file);
        setImage(compressed);
      } catch (err) {
        showToast(err.message || "Could not load image.");
        setImage("");
      }
    };

    if (input) {
      input.addEventListener("change", () => {
        if (input.files && input.files[0]) {
          handleFile(input.files[0]);
        }
      });
    }

    if (box) {
      box.addEventListener("dragover", (e) => {
        e.preventDefault();
        box.classList.add("dragover");
      });
      box.addEventListener("dragleave", () => {
        box.classList.remove("dragover");
      });
      box.addEventListener("drop", (e) => {
        e.preventDefault();
        box.classList.remove("dragover");
        const file = e.dataTransfer?.files?.[0];
        if (file) handleFile(file);
      });
    }

    return {
      getImage: () => currentDataUrl,
      reset: () => setImage(""),
    };
  };

  const expUpload = setupUploadControl("exp");
  const certUpload = setupUploadControl("cert");

  document.querySelectorAll(".remove-img-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (btn.dataset.target === "exp") expUpload.reset();
      if (btn.dataset.target === "cert") certUpload.reset();
    });
  });

  // Storage Helpers
  const loadItems = (key) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const saveItems = (key, items) => {
    try {
      localStorage.setItem(key, JSON.stringify(items));
      return true;
    } catch {
      showToast("Storage full! Try removing an older item or using a smaller image.");
      return false;
    }
  };

  // Render Custom Experiences
  const experienceTimeline = document.getElementById("experienceTimeline");
  let customExperiences = loadItems(STORAGE_KEYS.experiences);

  const renderCustomExperiences = () => {
    if (!experienceTimeline) return;
    experienceTimeline.querySelectorAll("[data-custom-exp]").forEach((el) => el.remove());

    // Prepend newest custom experiences at the top of the timeline
    [...customExperiences].reverse().forEach((item) => {
      const article = document.createElement("article");
      article.className = "timeline-item";
      article.dataset.customExp = item.id;

      const dot = document.createElement("div");
      dot.className = "timeline-dot";

      const card = document.createElement("div");
      card.className = "card";

      const head = document.createElement("div");
      head.className = "exp-item-head";

      const meta = document.createElement("div");
      meta.className = "card-meta";
      meta.textContent = item.date;

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete-entry-btn";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => {
        customExperiences = customExperiences.filter((x) => x.id !== item.id);
        saveItems(STORAGE_KEYS.experiences, customExperiences);
        renderCustomExperiences();
        showToast("Experience removed.");
      });

      head.append(meta, delBtn);

      const title = document.createElement("h3");
      title.textContent = item.title;

      const role = document.createElement("p");
      role.className = "card-role";
      role.textContent = item.org;

      const desc = document.createElement("p");
      desc.className = "card-text";
      desc.textContent = item.desc;

      card.append(head, title, role, desc);

      if (item.image) {
        const img = document.createElement("img");
        img.src = item.image;
        img.alt = `${item.title} documentation`;
        img.className = "entry-thumb exp-thumb";
        img.addEventListener("click", () =>
          openLightbox(item.image, `${item.title} — ${item.org}`)
        );
        card.appendChild(img);
      }

      article.append(dot, card);
      experienceTimeline.prepend(article);
    });
  };

  // Render Custom Certificates
  const certList = document.getElementById("certList");
  let customCertificates = loadItems(STORAGE_KEYS.certificates);

  const renderCustomCertificates = () => {
    if (!certList) return;
    certList.querySelectorAll("[data-custom-cert]").forEach((el) => el.remove());

    customCertificates.forEach((item) => {
      const li = document.createElement("li");
      li.dataset.customCert = item.id;

      const row = document.createElement("div");
      row.className = "cert-item-row";

      const textWrap = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = item.name;
      textWrap.appendChild(strong);
      const suffix = item.date ? ` — ${item.issuer} (${item.date})` : ` — ${item.issuer}`;
      textWrap.appendChild(document.createTextNode(suffix));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete-entry-btn";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => {
        customCertificates = customCertificates.filter((x) => x.id !== item.id);
        saveItems(STORAGE_KEYS.certificates, customCertificates);
        renderCustomCertificates();
        showToast("Certificate removed.");
      });

      row.append(textWrap, delBtn);
      li.appendChild(row);

      if (item.image) {
        const img = document.createElement("img");
        img.src = item.image;
        img.alt = `${item.name} certificate`;
        img.className = "entry-thumb";
        img.addEventListener("click", () =>
          openLightbox(item.image, `${item.name} — ${item.issuer}`)
        );
        li.appendChild(img);
      }

      certList.appendChild(li);
    });
  };

  // Open Modals
  const openExpModalBtn = document.getElementById("openExpModalBtn");
  if (openExpModalBtn) {
    openExpModalBtn.addEventListener("click", () => openModal("expModal"));
  }

  const openCertModalBtn = document.getElementById("openCertModalBtn");
  if (openCertModalBtn) {
    openCertModalBtn.addEventListener("click", () => openModal("certModal"));
  }

  // Handle Form Submissions
  const expForm = document.getElementById("expForm");
  if (expForm) {
    expForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("expTitle").value.trim();
      const org = document.getElementById("expOrg").value.trim();
      const date = document.getElementById("expDate").value.trim();
      const desc = document.getElementById("expDesc").value.trim();
      if (!title || !org || !date || !desc) return;

      const newExp = {
        id: `exp_${Date.now()}`,
        title,
        org,
        date,
        desc,
        image: expUpload.getImage(),
      };

      const next = [...customExperiences, newExp];
      if (saveItems(STORAGE_KEYS.experiences, next)) {
        customExperiences = next;
        renderCustomExperiences();
        expForm.reset();
        expUpload.reset();
        closeModal("expModal");
        showToast("Experience added!");
      }
    });
  }

  const certForm = document.getElementById("certForm");
  if (certForm) {
    certForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("certName").value.trim();
      const issuer = document.getElementById("certIssuer").value.trim();
      const date = document.getElementById("certDate").value.trim();
      if (!name || !issuer) return;

      const newCert = {
        id: `cert_${Date.now()}`,
        name,
        issuer,
        date,
        image: certUpload.getImage(),
      };

      const next = [...customCertificates, newCert];
      if (saveItems(STORAGE_KEYS.certificates, next)) {
        customCertificates = next;
        renderCustomCertificates();
        certForm.reset();
        certUpload.reset();
        closeModal("certModal");
        showToast("Certificate added!");
      }
    });
  }

  renderCustomExperiences();
  renderCustomCertificates();
});
