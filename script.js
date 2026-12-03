const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navbar");
const sidebarOverlay = document.querySelector(".sidebar-overlay");
const navigationLinks = document.querySelectorAll(".navbar a");

function openSidebar() {
    navigation.classList.add("is-open");
    sidebarOverlay.classList.add("is-visible");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation");
    document.body.style.overflow = "hidden";
}

function closeSidebar() {
    navigation.classList.remove("is-open");
    sidebarOverlay.classList.remove("is-visible");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    document.body.style.overflow = "";
}

menuToggle.addEventListener("click", () => {
    if (navigation.classList.contains("is-open")) {
        closeSidebar();
    } else {
        openSidebar();
    }
});

sidebarOverlay.addEventListener("click", closeSidebar);

navigationLinks.forEach((link) => {
    link.addEventListener("click", closeSidebar);
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeSidebar();
    }
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
        closeSidebar();
    }
});