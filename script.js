document.addEventListener("DOMContentLoaded", () => {
  const MIN_NAME_LENGTH = 2;
  const MIN_PHONE_DIGITS = 10;
  const burgerBtn = document.getElementById("burgerBtn");
  const navMenu = document.getElementById("navMenu");

  burgerBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    burgerBtn.setAttribute("aria-expanded", String(isOpen));
    burgerBtn.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      burgerBtn.setAttribute("aria-expanded", "false");
      burgerBtn.setAttribute("aria-label", "Открыть меню");
    });
  });

  const serviceGrid = document.getElementById("serviceGrid");
  const serviceCards = Array.from(serviceGrid.querySelectorAll(".service-card"));
  const searchInput = document.getElementById("serviceSearch");
  const sortSelect = document.getElementById("serviceSort");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const catalogEmpty = document.getElementById("catalogEmpty");
  let activeCategory = "all";

  const applyServiceFilters = () => {
    const query = searchInput.value.trim().toLocaleLowerCase("ru");
    let visibleCount = 0;

    serviceCards.forEach((card) => {
      const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
      const searchableText = `${card.dataset.name} ${card.textContent}`.toLocaleLowerCase("ru");
      const matchesSearch = !query || searchableText.includes(query);
      const isVisible = matchesCategory && matchesSearch;

      card.classList.toggle("hidden", !isVisible);
      if (isVisible) visibleCount += 1;
    });

    catalogEmpty.hidden = visibleCount > 0;
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      filterButtons.forEach((filter) => {
        const isActive = filter === button;
        filter.classList.toggle("active", isActive);
        filter.setAttribute("aria-pressed", String(isActive));
      });
      applyServiceFilters();
    });
  });

  searchInput.addEventListener("input", applyServiceFilters);

  sortSelect.addEventListener("change", () => {
    const mode = sortSelect.value;
    const sortedCards = [...serviceCards];

    if (mode === "price-asc") {
      sortedCards.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
    } else if (mode === "price-desc") {
      sortedCards.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
    }

    sortedCards.forEach((card) => serviceGrid.appendChild(card));
  });

  document.getElementById("resetFiltersBtn").addEventListener("click", () => {
    activeCategory = "all";
    searchInput.value = "";
    sortSelect.value = "default";
    filterButtons.forEach((button) => {
      const isAll = button.dataset.category === "all";
      button.classList.toggle("active", isAll);
      button.setAttribute("aria-pressed", String(isAll));
    });
    serviceCards.forEach((card) => serviceGrid.appendChild(card));
    applyServiceFilters();
  });

  const modal = document.getElementById("serviceModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalDescription = document.getElementById("modalDescription");
  const modalDuration = document.getElementById("modalDuration");
  const modalPrice = document.getElementById("modalPrice");
  const bookingService = document.getElementById("bookingService");
  const bookingDate = document.getElementById("bookingDate");
  let activeService = "";
  let modalTrigger = null;

  const openServiceModal = (card, trigger) => {
    activeService = card.dataset.name;
    modalTrigger = trigger;
    modalTitle.textContent = activeService;
    modalDescription.textContent = card.dataset.description;
    modalDuration.textContent = card.dataset.duration;
    modalPrice.textContent = `от ${Number(card.dataset.price).toLocaleString("ru-RU")} ₽`;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    document.getElementById("closeModalBtn").focus();
  };

  const closeServiceModal = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (modalTrigger) modalTrigger.focus();
  };

  serviceGrid.addEventListener("click", (event) => {
    const trigger = event.target.closest(".service-more");
    if (!trigger) return;
    openServiceModal(trigger.closest(".service-card"), trigger);
  });

  document.getElementById("closeModalBtn").addEventListener("click", closeServiceModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeServiceModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("open")) closeServiceModal();
  });

  document.getElementById("modalBookBtn").addEventListener("click", () => {
    bookingService.value = activeService;
    closeServiceModal();
  });

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  bookingDate.min = localToday;

  const bookingForm = document.getElementById("bookingForm");
  const clientName = document.getElementById("clientName");
  const clientPhone = document.getElementById("clientPhone");
  const nameError = document.getElementById("nameError");
  const phoneError = document.getElementById("phoneError");
  const formStatus = document.getElementById("formStatus");

  const setFieldError = (field, errorElement, message) => {
    errorElement.textContent = message;
    field.classList.toggle("is-invalid", Boolean(message));
    field.setAttribute("aria-invalid", String(Boolean(message)));
  };

  [clientName, clientPhone].forEach((field) => {
    field.addEventListener("input", () => {
      field.classList.remove("is-invalid");
      field.setAttribute("aria-invalid", "false");
      if (field === clientName) nameError.textContent = "";
      if (field === clientPhone) phoneError.textContent = "";
      formStatus.textContent = "";
    });
  });

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "";

    const nameIsValid = clientName.value.trim().length >= MIN_NAME_LENGTH;
    const phoneIsValid = clientPhone.value.replace(/\D/g, "").length >= MIN_PHONE_DIGITS;

    setFieldError(clientName, nameError, nameIsValid ? "" : `Введите имя (не менее ${MIN_NAME_LENGTH} знаков).`);
    setFieldError(clientPhone, phoneError, phoneIsValid ? "" : `Телефон должен содержать не менее ${MIN_PHONE_DIGITS} цифр.`);

    if (!nameIsValid || !phoneIsValid) {
      formStatus.textContent = "Проверьте поля, отмеченные сообщениями об ошибке.";
      return;
    }

    const service = bookingService.value || "услуга не выбрана";
    const visitDate = bookingDate.value || "дата не выбрана";
    formStatus.textContent = `Данные проверены: ${service}, ${visitDate}. Заявка не отправлена — подключите обработчик формы для публикации.`;
  });
});
