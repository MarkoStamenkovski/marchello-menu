
// =========================
// OPEN IMAGE
// =========================

function openImage(imagePath) {
    const modal = document.getElementById("imageModal");
    const modalImage = document.getElementById("modalImage");

    modalImage.src = imagePath;
    modal.classList.add("active");

    document.body.style.overflow = "hidden";
}


// =========================
// CLOSE IMAGE
// =========================

function closeImage(event) {
    if (event && event.target.tagName !== "BUTTON") {
        return;
    }

    const modal = document.getElementById("imageModal");
    const modalImage = document.getElementById("modalImage");

    modal.classList.remove("active");

    document.body.style.overflow = "";

    setTimeout(() => {
        modalImage.src = "";
    }, 300);
}


// =========================
// CLOSE WITH ESCAPE
// =========================

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        const modal = document.getElementById("imageModal");

        if (modal.classList.contains("active")) {
            closeImage();
        }
    }
});
