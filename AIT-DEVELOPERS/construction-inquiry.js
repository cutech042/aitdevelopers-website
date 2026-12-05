// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("active");
    const isOpen = navLinks.classList.contains("active");
    menuToggle.setAttribute("aria-expanded", isOpen);
    menuToggle.innerHTML = isOpen ? "✕" : "☰";
});

// Construction inquiry form (Netlify Forms + WhatsApp)
const WA_NUMBER = "923041449007";

// ---- Price settings (change here if rates change) ----
const MARLA_SQFT = 225;   // 1 Marla = 225 sq ft
const KANAL_MARLA = 20;      // 1 Kanal = 20 Marla
const FLOORS = { "Single Storey": 1, "Double Storey": 2 };
const RATES = {
    "Residential": { "A+ Quality": 8000, "A Quality": 7000 },
    "Commercial":  { "A+ Quality": 10000, "A Quality": 8000 }
};
const RATE_NOTE = { "Residential": " (With finishing)", "Commercial": "" };

const form = document.getElementById("enquiryForm");
const submitBtn = document.getElementById("enquirySubmit");
const formSuccess = document.getElementById("formSuccess");
const waFallback = document.getElementById("waFallback");
const plotOtherWrap = document.getElementById("plotOtherWrap");

function getDateTime() {
    return new Date().toLocaleString("en-GB", {
        timeZone: "Asia/Karachi", day: "2-digit", month: "short",
        year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true
    });
}

function setError(name, message) {
    const field = form.querySelector('[data-field="' + name + '"]');
    if (!field) return;
    field.classList.toggle("error", Boolean(message));
    field.querySelector(".error-msg").textContent = message || "";
}

// Ask Residential / Commercial after either option is selected
const plotTypeWrap = document.getElementById("plotTypeWrap");
const plotTypeLegend = document.getElementById("plotTypeLegend");
form.querySelectorAll('input[name="own_plot"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
        const ownsPlot = form.own_plot.value.indexOf("Yes") === 0;
        plotTypeLegend.textContent = ownsPlot
            ? "Is your plot Residential or Commercial? *"
            : "Do you need a Residential or Commercial plot? *";
        plotTypeWrap.hidden = false;
    });
});

// Show the "Other" plot size box only when needed
form.querySelectorAll('input[name="plot_size"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
        const isOther = form.plot_size.value === "Other";
        plotOtherWrap.hidden = !isOther;
        if (isOther) {
            document.getElementById("plotOther").focus();
        } else {
            document.getElementById("plotOther").value = "";
            setError("plotother", "");
        }
    });
});

// Clear an error as soon as the user edits that field
form.querySelectorAll("input, textarea").forEach(function (el) {
    el.addEventListener("input", function () {
        const f = el.closest("[data-field]");
        if (f) setError(f.dataset.field, "");
    });
    el.addEventListener("change", function () {
        const f = el.closest("[data-field]");
        if (f) setError(f.dataset.field, "");
    });
});

// ---- Estimated cost ----

function formatNumber(n) {
    return Math.round(n).toLocaleString("en-US");
}

function toWords(n) {
    if (n >= 10000000) return (+(n / 10000000).toFixed(2)) + " Crore";
    if (n >= 100000) return (+(n / 100000).toFixed(2)) + " Lakh";
    return "";
}

function getPlotArea() {
    const text = form.plot_size.value === "Other"
        ? form.plot_size_other.value
        : form.plot_size.value;
    const m = text.match(/(\d+(?:\.\d+)?)\s*(marla|kanal)/i);
    if (!m) return null;
    const qty = parseFloat(m[1]);
    const isMarla = m[2].toLowerCase() === "marla";
    return {
        label: qty + " " + (isMarla ? "Marla" : "Kanal"),
        sqft: qty * (isMarla ? 1 : KANAL_MARLA) * MARLA_SQFT
    };
}

// Returns null (not ready), {custom:true} or the full estimate
function calcEstimate() {
    const plotType = form.plot_type.value;
    const plotSize = form.plot_size.value;
    const ctype = form.construction_type.value;
    const quality = form.construction_quality.value;

    if (!plotType || !plotSize || !ctype || !quality) return null;

    const plot = getPlotArea();
    const floors = FLOORS[ctype];
    if (!plot || !floors) return { custom: true };

    const rate = RATES[plotType][quality];
    const covered = plot.sqft * floors;

    return {
        custom: false,
        plotType: plotType,
        quality: quality,
        ctype: ctype,
        plot: plot,
        floors: floors,
        covered: covered,
        rate: rate,
        total: covered * rate
    };
}

const estimateBox = document.getElementById("estimateBox");
const estimateBody = document.getElementById("estimateBody");

function updateEstimate() {
    const est = calcEstimate();

    if (!est) {
        estimateBox.hidden = true;
        return;
    }

    if (est.custom) {
        estimateBody.innerHTML =
            '<p class="estimate-custom">Your quotation will be prepared by our team after reviewing your requirements.</p>';
        estimateBox.hidden = false;
        return;
    }

    const words = toWords(est.total);

    estimateBody.innerHTML =
        '<div class="estimate-row"><span>Plot Size</span><strong>' + est.plot.label +
            ' (' + formatNumber(est.plot.sqft) + ' Sq. Ft.)</strong></div>' +
        '<div class="estimate-row"><span>Construction</span><strong>' + est.ctype +
            ' (' + formatNumber(est.covered) + ' Sq. Ft. covered)</strong></div>' +
        '<div class="estimate-row"><span>Package</span><strong>' + est.plotType + ' - ' + est.quality +
            ' @ PKR ' + formatNumber(est.rate) + ' / Sq. Ft.</strong></div>' +
        '<div class="estimate-total"><span>Estimated Total Cost</span><strong>PKR ' +
            formatNumber(est.total) + (words ? ' <small>(' + words + ')</small>' : '') + '</strong></div>' +
        '<p class="estimate-note">This is an approximate estimate based on your plot size and selected package. ' +
            'Final quotation will be provided after reviewing project requirements, drawings and specifications.</p>';

    estimateBox.hidden = false;
}

form.addEventListener("change", updateEstimate);
form.addEventListener("input", updateEstimate);

function validateForm() {
    let valid = true;
    const phoneDigits = form.phone.value.replace(/\D/g, "");
    const email = form.email.value.trim();

    if (!form.own_plot.value) { setError("ownplot", "Please select an option"); valid = false; }
    if (form.own_plot.value && !form.plot_type.value) { setError("plottype", "Please select Residential or Commercial"); valid = false; }
    if (form.plot_location.value.trim().length < 2) { setError("plotlocation", "Please enter the plot location"); valid = false; }
    if (!form.plot_size.value) { setError("plotsize", "Please select a plot size"); valid = false; }
    else if (form.plot_size.value === "Other" && form.plot_size_other.value.trim().length < 1) {
        setError("plotother", "Please enter your plot size"); valid = false;
    }
    if (!form.construction_type.value) { setError("ctype", "Please select a construction type"); valid = false; }
    if (!form.construction_quality.value) { setError("quality", "Please select a construction quality"); valid = false; }
    if (form.name.value.trim().length < 3) { setError("name", "Please enter your full name"); valid = false; }
    if (!/^(92|0)?3\d{9}$/.test(phoneDigits)) { setError("phone", "Enter a valid mobile number (03XX XXXXXXX)"); valid = false; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("email", "Enter a valid email address"); valid = false; }

    return valid;
}

form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!validateForm()) {
        const first = form.querySelector(".error");
        if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
    }

    const dateTime = getDateTime();
    document.getElementById("submittedAt").value = dateTime;

    const plotSize = form.plot_size.value === "Other"
        ? "Other - " + form.plot_size_other.value.trim()
        : form.plot_size.value;

    const est = calcEstimate();
    let estimateLines = "";
    let estimateText = "To be quoted after review";

    if (est && !est.custom) {
        const words = toWords(est.total);
        estimateText = "PKR " + formatNumber(est.total) + (words ? " (" + words + ")" : "") + " (approx.)";
        estimateLines =
            "Covered Area: " + formatNumber(est.covered) + " Sq. Ft. (approx.)\n" +
            "Package Rate: PKR " + formatNumber(est.rate) + " / Sq. Ft." + RATE_NOTE[est.plotType] + "\n";
    }

    document.getElementById("estimatedCost").value = estimateText;

    const quality = form.construction_quality.value;

    const message =
        "New Construction Inquiry - AIT DEVELOPERS\n" +
        "Date: " + dateTime + "\n" +
        "Name: " + form.name.value.trim() + "\n" +
        "Phone: " + form.phone.value.trim() + "\n" +
        "Email: " + (form.email.value.trim() || "Not provided") + "\n" +
        "Own Plot: " + form.own_plot.value + "\n" +
        (form.plot_type.value ? "Plot Type: " + form.plot_type.value + "\n" : "") +
        "Plot Location: " + form.plot_location.value.trim() + "\n" +
        "Plot Size: " + plotSize + "\n" +
        "Construction Type: " + form.construction_type.value + "\n" +
        "Quality: " + quality + "\n" +
        estimateLines +
        "Estimated Cost: " + estimateText + "\n" +
        "Additional Requirements: " + (form.details.value.trim() || "Not provided");

    const waUrl = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(message);

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    const save = fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString()
    }).catch(function () {});
    const timeout = new Promise(function (r) { setTimeout(r, 4000); });

    Promise.race([save, timeout]).then(function () {
        waFallback.href = waUrl;
        window.open(waUrl, "_blank");
        form.hidden = true;
        formSuccess.hidden = false;
        formSuccess.scrollIntoView({ behavior: "smooth", block: "center" });
        form.reset();
        plotOtherWrap.hidden = true;
        plotTypeWrap.hidden = true;
        estimateBox.hidden = true;
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-brands fa-whatsapp"></i> Submit Inquiry';
    });
});
