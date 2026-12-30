"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* Language Selection */
    const languageButtons = document.querySelectorAll(".language-button");
    let currentLanguage = "en";

    try {
        currentLanguage = localStorage.getItem("journeyLanguage") === "fr" ? "fr" : "en";
    } catch (error) {
        currentLanguage = "en";
    }

    function setLanguage(language) {
        currentLanguage = language === "fr" ? "fr" : "en";
        document.documentElement.lang = currentLanguage;

        document.querySelectorAll("[data-en][data-fr]").forEach(element => {
            element.textContent = element.dataset[currentLanguage];
        });

        document.querySelectorAll("[data-placeholder-en][data-placeholder-fr]").forEach(element => {
            element.placeholder = currentLanguage === "fr"
                ? element.dataset.placeholderFr
                : element.dataset.placeholderEn;
        });

        document.querySelectorAll("[data-label-en][data-label-fr]").forEach(element => {
            element.setAttribute("aria-label", currentLanguage === "fr"
                ? element.dataset.labelFr
                : element.dataset.labelEn);
        });

        languageButtons.forEach(button => {
            const isActive = button.dataset.lang === currentLanguage;
            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        try {
            localStorage.setItem("journeyLanguage", currentLanguage);
        } catch (error) {
            console.warn("Language preference could not be saved.");
        }

        updateMenuLabel();

        if (lightbox && !lightbox.hidden) {
            displayImage(currentImageIndex);
        }

        if (formStatus && formStatus.dataset.status) {
            showFormStatus(formStatus.dataset.status);
        }

        updateSubmitButton();
    }

    languageButtons.forEach(button => {
        button.addEventListener("click", () => {
            setLanguage(button.dataset.lang);
        });
    });

    /* Responsive Hamburger Menu */
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const mobileBreakpoint = window.matchMedia("(max-width: 1350px)");

    function updateMenuLabel() {
        if (!menuToggle) {
            return;
        }

        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

        const label = currentLanguage === "fr"
            ? (isOpen ? "Fermer le menu" : "Ouvrir le menu")
            : (isOpen ? "Close navigation" : "Open navigation");

        menuToggle.setAttribute("aria-label", label);
    }

    function toggleMenu(isOpen) {
        if (!menuToggle || !navLinks) {
            return;
        }

        navLinks.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));

        const menuIcon = menuToggle.querySelector("i");

        if (menuIcon) {
            menuIcon.classList.toggle("fa-bars", !isOpen);
            menuIcon.classList.toggle("fa-xmark", isOpen);
        }

        updateMenuLabel();
    }

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
            toggleMenu(!isOpen);
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                toggleMenu(false);
            });
        });

        document.addEventListener("click", event => {
            if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
                toggleMenu(false);
            }
        });

        mobileBreakpoint.addEventListener("change", event => {
            if (!event.matches) {
                toggleMenu(false);
            }
        });
    }

    /* Interactive Lightbox */
    const lightbox = document.getElementById("lightbox");
    const lightboxImage = document.getElementById("lightboxImage");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const lightboxClose = document.getElementById("lightboxClose");
    const lightboxPrev = document.getElementById("lightboxPrev");
    const lightboxNext = document.getElementById("lightboxNext");
    const lightboxTriggers = document.querySelectorAll(".lightbox-trigger");

    const lightboxItems = [];
    let currentImageIndex = 0;
    let previousFocus = null;
    let touchStartX = 0;
    let touchStartY = 0;

    const lightboxReady = Boolean(
        lightbox &&
        lightboxImage &&
        lightboxCaption &&
        lightboxClose &&
        lightboxPrev &&
        lightboxNext
    );

    lightboxTriggers.forEach(trigger => {
        const image = trigger.querySelector("img");
        const imageSource = trigger.dataset.image || image?.getAttribute("src");

        if (!imageSource) {
            return;
        }

        let imageIndex = lightboxItems.findIndex(item => item.src === imageSource);

        if (imageIndex === -1) {
            lightboxItems.push({
                src: imageSource,
                alt: image?.alt || "",
                captionEn: trigger.dataset.captionEn || image?.alt || "",
                captionFr: trigger.dataset.captionFr || trigger.dataset.captionEn || image?.alt || ""
            });

            imageIndex = lightboxItems.length - 1;
        }

        trigger.addEventListener("click", () => {
            openLightbox(imageIndex, trigger);
        });
    });

    function displayImage(index) {
        if (!lightboxReady || lightboxItems.length === 0) {
            return;
        }

        currentImageIndex = (index + lightboxItems.length) % lightboxItems.length;

        const item = lightboxItems[currentImageIndex];
        const caption = currentLanguage === "fr" ? item.captionFr : item.captionEn;

        lightboxImage.src = item.src;
        lightboxImage.alt = caption || item.alt;
        lightboxCaption.textContent = caption;

        lightboxPrev.hidden = lightboxItems.length < 2;
        lightboxNext.hidden = lightboxItems.length < 2;

        lightbox.setAttribute("aria-label", currentLanguage === "fr"
            ? "Visionneuse d'images"
            : "Image viewer");

        lightboxClose.setAttribute("aria-label", currentLanguage === "fr"
            ? "Fermer l'image"
            : "Close image viewer");

        lightboxPrev.setAttribute("aria-label", currentLanguage === "fr"
            ? "Image précédente"
            : "Previous image");

        lightboxNext.setAttribute("aria-label", currentLanguage === "fr"
            ? "Image suivante"
            : "Next image");
    }

    function openLightbox(index, trigger) {
        if (!lightboxReady) {
            return;
        }

        previousFocus = trigger || document.activeElement;

        toggleMenu(false);
        displayImage(index);

        lightbox.hidden = false;
        document.body.classList.add("lightbox-open");

        lightboxClose.focus();
    }

    function closeLightbox() {
        if (!lightboxReady || lightbox.hidden) {
            return;
        }

        lightbox.hidden = true;
        document.body.classList.remove("lightbox-open");

        lightboxImage.removeAttribute("src");

        if (previousFocus && document.contains(previousFocus)) {
            previousFocus.focus();
        }
    }

    function previousImage() {
        displayImage(currentImageIndex - 1);
    }

    function nextImage() {
        displayImage(currentImageIndex + 1);
    }

    if (lightboxReady) {
        lightboxClose.addEventListener("click", closeLightbox);
        lightboxPrev.addEventListener("click", previousImage);
        lightboxNext.addEventListener("click", nextImage);

        lightbox.addEventListener("click", event => {
            if (event.target === lightbox) {
                closeLightbox();
            }
        });

        /* Touchscreen Navigation */
        lightbox.addEventListener("touchstart", event => {
            touchStartX = event.changedTouches[0].screenX;
            touchStartY = event.changedTouches[0].screenY;
        }, { passive: true });

        lightbox.addEventListener("touchend", event => {
            const touchEndX = event.changedTouches[0].screenX;
            const touchEndY = event.changedTouches[0].screenY;

            const horizontalDistance = touchStartX - touchEndX;
            const verticalDistance = touchStartY - touchEndY;

            if (Math.abs(horizontalDistance) < 60 ||
                Math.abs(horizontalDistance) < Math.abs(verticalDistance)) {
                return;
            }

            if (horizontalDistance > 0) {
                nextImage();
            } else {
                previousImage();
            }
        }, { passive: true });
    }

    /* Keyboard Navigation and Accessibility */
    document.addEventListener("keydown", event => {
        if (lightboxReady && !lightbox.hidden) {
            if (event.key === "Escape") {
                event.preventDefault();
                closeLightbox();
            }

            if (event.key === "ArrowLeft") {
                event.preventDefault();
                previousImage();
            }

            if (event.key === "ArrowRight") {
                event.preventDefault();
                nextImage();
            }

            if (event.key === "Tab") {
                const focusableElements = Array.from(
                    lightbox.querySelectorAll("button:not([disabled])")
                ).filter(element => !element.hidden);

                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

                if (event.shiftKey && document.activeElement === firstElement) {
                    event.preventDefault();
                    lastElement.focus();
                } else if (!event.shiftKey && document.activeElement === lastElement) {
                    event.preventDefault();
                    firstElement.focus();
                }
            }

            return;
        }

        if (event.key === "Escape" && menuToggle &&
            menuToggle.getAttribute("aria-expanded") === "true") {
            toggleMenu(false);
            menuToggle.focus();
        }
    });

    /* Back to Top */
    const backToTop = document.getElementById("backToTop");

    if (backToTop) {
        function updateBackToTop() {
            backToTop.hidden = window.scrollY < 400;
        }

        window.addEventListener("scroll", updateBackToTop, { passive: true });

        backToTop.addEventListener("click", () => {
            const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

            window.scrollTo({
                top: 0,
                behavior: reducedMotion ? "instant" : "smooth"
            });
        });

        updateBackToTop();
    }

    /* Automatic Copyright Year */
    const currentYear = document.getElementById("currentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    /* Formspree Contact Form */
    const contactForm = document.getElementById("contactForm");
    const formStatus = document.getElementById("formStatus");
    const submitButton = contactForm?.querySelector('button[type="submit"]');

    let isSubmitting = false;

    const formMessages = {
        en: {
            success: "Thank you for your message. Your inquiry has been sent successfully.",
            error: "Your message could not be sent. Please try again.",
            network: "A connection error occurred. Please check your internet connection and try again.",
            configuration: "The contact form is temporarily unavailable.",
            sending: "Sending your message...",
            submit: "Send Message"
        },
        fr: {
            success: "Merci pour votre message. Votre demande a été envoyée avec succès.",
            error: "Votre message n'a pas pu être envoyé. Veuillez réessayer.",
            network: "Une erreur de connexion est survenue. Veuillez vérifier votre connexion Internet et réessayer.",
            configuration: "Le formulaire de contact est temporairement indisponible.",
            sending: "Envoi de votre message...",
            submit: "Envoyer le message"
        }
    };

    function showFormStatus(status) {
        if (!formStatus) {
            return;
        }

        formStatus.dataset.status = status;
        formStatus.textContent = formMessages[currentLanguage][status] || "";
        formStatus.classList.remove("success", "error");

        if (status === "success") {
            formStatus.classList.add("success");
        } else if (["error", "network", "configuration"].includes(status)) {
            formStatus.classList.add("error");
        }

        formStatus.hidden = false;
    }

    function updateSubmitButton() {
        if (!submitButton) {
            return;
        }

        submitButton.disabled = isSubmitting;

        const submitText = submitButton.querySelector(".submit-text") || submitButton;

        submitText.textContent = isSubmitting
            ? formMessages[currentLanguage].sending
            : formMessages[currentLanguage].submit;
    }

    if (contactForm) {
        contactForm.addEventListener("submit", async event => {
            event.preventDefault();

            if (isSubmitting || !contactForm.reportValidity()) {
                return;
            }

            const endpoint = contactForm.getAttribute("action") || "";

            if (!/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint)) {
                showFormStatus("configuration");
                return;
            }

            isSubmitting = true;
            updateSubmitButton();
            showFormStatus("sending");

            const formData = new FormData(contactForm);

            formData.set("language", currentLanguage === "fr" ? "French" : "English");

            try {
                const response = await fetch(endpoint, {
                    method: "POST",
                    body: formData,
                    headers: {
                        "Accept": "application/json"
                    }
                });

                if (response.ok) {
                    contactForm.reset();
                    showFormStatus("success");
                } else {
                    showFormStatus("error");
                }
            } catch (error) {
                showFormStatus("network");
            } finally {
                isSubmitting = false;
                updateSubmitButton();
            }
        });
    }

    /* Initialize Website */
    setLanguage(currentLanguage);

});