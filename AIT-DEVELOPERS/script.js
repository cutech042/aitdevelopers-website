// Mobile Navigation

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", function () {

    navLinks.classList.toggle("active");

    const isOpen = navLinks.classList.contains("active");

    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.innerHTML = isOpen ? "✕" : "☰";

});

// Close menu after clicking a link

document.querySelectorAll(".nav-links a").forEach(function(link) {

    link.addEventListener("click", function() {

        navLinks.classList.remove("active");

        menuToggle.innerHTML = "☰";

        menuToggle.setAttribute("aria-expanded", "false");

    });

});

// About Video Sound Toggle

const aboutVideo = document.getElementById("aboutVideo");
const soundToggle = document.getElementById("soundToggle");

soundToggle.addEventListener("click", function () {

    aboutVideo.muted = !aboutVideo.muted;

    soundToggle.innerHTML = aboutVideo.muted
        ? '<i class="fa-solid fa-volume-xmark"></i>'
        : '<i class="fa-solid fa-volume-high"></i>';

    if (aboutVideo.paused) {
        aboutVideo.play();
    }

});

// Enquiry Form (Netlify Forms + WhatsApp)

const WA_NUMBER = "923041449007";

const enquiryForm = document.getElementById("enquiryForm");
const enquirySubmit = document.getElementById("enquirySubmit");
const formSuccess = document.getElementById("formSuccess");
const waFallback = document.getElementById("waFallback");

function getDateTime() {
    return new Date().toLocaleString("en-GB", {
        timeZone: "Asia/Karachi",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}

function setError(name, message) {
    const field = enquiryForm.querySelector('[data-field="' + name + '"]');
    field.classList.toggle("error", Boolean(message));
    field.querySelector(".error-msg").textContent = message || "";
}

// Add commas while typing amounts (500000 -> 500,000)

["advance", "instalment"].forEach(function (id) {
    const input = document.getElementById(id);
    input.addEventListener("input", function () {
        const digits = input.value.replace(/\D/g, "");
        input.value = digits ? Number(digits).toLocaleString("en-US") : "";
    });
});

// Clear error when user edits a field

enquiryForm.querySelectorAll("input, select").forEach(function (el) {
    el.addEventListener("input", function () {
        const field = el.closest(".form-field");
        if (field) {
            setError(field.dataset.field, "");
        }
    });
});

function validateForm() {
    let valid = true;

    const phoneDigits = enquiryForm.phone.value.replace(/\D/g, "");
    const email = enquiryForm.email.value.trim();

    if (!/^(92|0)?3\d{9}$/.test(phoneDigits)) {
        setError("phone", "Enter a valid mobile number (03XX XXXXXXX)");
        valid = false;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("email", "Enter a valid email address");
        valid = false;
    }

    if (enquiryForm.location.value.trim().length < 2) {
        setError("location", "Please enter your location");
        valid = false;
    }

    if (!enquiryForm.property_type.value) {
        setError("property", "Please select a property type");
        valid = false;
    }

    if (!enquiryForm.advance_amount.value.replace(/\D/g, "")) {
        setError("advance", "Please enter the advance amount");
        valid = false;
    }

    if (!enquiryForm.monthly_instalment.value.replace(/\D/g, "")) {
        setError("instalment", "Please enter the monthly instalment");
        valid = false;
    }

    return valid;
}

enquiryForm.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!validateForm()) {
        const firstError = enquiryForm.querySelector(".form-field.error");
        if (firstError) {
            firstError.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
    }

    const dateTime = getDateTime();
    document.getElementById("submittedAt").value = dateTime;

    const message =
        "New Enquiry - AIT DEVELOPERS\n" +
        "Date: " + dateTime + "\n" +
        "Phone: " + enquiryForm.phone.value.trim() + "\n" +
        "Email: " + (enquiryForm.email.value.trim() || "Not provided") + "\n" +
        "Location: " + enquiryForm.location.value.trim() + "\n" +
        "Property: " + enquiryForm.property_type.value + "\n" +
        "Advance: Rs. " + enquiryForm.advance_amount.value + "\n" +
        "Monthly Instalment: Rs. " + enquiryForm.monthly_instalment.value;

    const waUrl = "https://wa.me/" + WA_NUMBER +
                  "?text=" + encodeURIComponent(message);

    enquirySubmit.disabled = true;
    enquirySubmit.textContent = "Sending...";

    // 1) Save the enquiry in Netlify Forms (email notification)
    const saveToNetlify = fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(enquiryForm)).toString()
    }).catch(function () {});

    // Do not wait more than 4 seconds
    const timeout = new Promise(function (resolve) {
        setTimeout(resolve, 4000);
    });

    // 2) Then open WhatsApp with the ready message
    Promise.race([saveToNetlify, timeout]).then(function () {

        waFallback.href = waUrl;
        window.open(waUrl, "_blank");

        enquiryForm.hidden = true;
        formSuccess.hidden = false;
        formSuccess.scrollIntoView({ behavior: "smooth", block: "center" });

        enquiryForm.reset();
        enquirySubmit.disabled = false;
        enquirySubmit.innerHTML =
            '<i class="fa-brands fa-whatsapp"></i> Send on WhatsApp';
    });

});

// Automatic Current Year

document.getElementById("year").textContent =
    new Date().getFullYear();
