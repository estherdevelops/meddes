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

const reviewForm = document.querySelector("#review-form");

if (reviewForm) {
    const ratingInputs = document.querySelectorAll('input[name="rating"]');
    const improvementFields = document.querySelector("#improvement-fields");
    const reasonInput = document.querySelector("#review-reason");
    const adviceInput = document.querySelector("#review-advice");
    const anonymousInput = document.querySelector("#stay-anonymous");
    const identityFields = document.querySelector("#identity-fields");
    const reviewStatus = document.querySelector("#review-status");
    const reviewList = document.querySelector("#review-list");
    const showMoreReviews = document.querySelector("#show-more-reviews");
    const reviewsStorageKey = "meddes-customer-reviews";
    let reviews = [];
    let showAllReviews = false;

    function updateReviewVisibility() {
        const cards = reviewList.querySelectorAll(".review-card");
        cards.forEach((card, index) => {
            card.hidden = !showAllReviews && index >= 3;
        });
        showMoreReviews.hidden = cards.length <= 3;
        showMoreReviews.textContent = showAllReviews ? "Show fewer reviews" : "Show more reviews";
    }

    function renderReview(review) {
        const card = document.createElement("article");
        card.className = "review-card";
        card.dataset.rating = review.rating;
        card.dataset.name = review.name;
        card.dataset.address = review.address;
        card.dataset.reason = review.reason;
        card.dataset.advice = review.advice;

        const stars = document.createElement("p");
        stars.className = "review-card-stars";
        stars.textContent = `${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`;
        stars.setAttribute("aria-label", `${review.rating} out of 5 stars`);
        card.appendChild(stars);

        const reviewer = document.createElement("p");
        reviewer.className = "review-card-reviewer";
        reviewer.textContent = review.address ? `${review.name} · ${review.address}` : review.name;
        card.appendChild(reviewer);

        if (review.reason) {
            const reason = document.createElement("p");
            reason.textContent = `What went wrong: ${review.reason}`;
            card.appendChild(reason);
        }

        if (review.advice) {
            const advice = document.createElement("p");
            advice.textContent = `Suggestion: ${review.advice}`;
            card.appendChild(advice);
        }

        reviewList.prepend(card);
    }

    try {
        const savedReviews = JSON.parse(localStorage.getItem(reviewsStorageKey) || "[]");
        if (Array.isArray(savedReviews)) {
            reviews = savedReviews.filter((review) =>
                review && Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5 &&
                typeof review.name === "string" && typeof review.address === "string" &&
                typeof review.reason === "string" && typeof review.advice === "string"
            );
            reviews.slice().reverse().forEach(renderReview);
        }
        if (reviewList.querySelector(".review-card")) {
            reviewList.querySelector(".review-empty").remove();
        }
        updateReviewVisibility();
    } catch (error) {
        console.error("Could not load saved reviews.", error);
        reviewStatus.textContent = "Saved reviews could not be loaded in this browser.";
    }

    showMoreReviews.addEventListener("click", () => {
        showAllReviews = !showAllReviews;
        updateReviewVisibility();
    });

    ratingInputs.forEach((ratingInput) => {
        ratingInput.addEventListener("change", () => {
            const needsImprovement = Number(ratingInput.value) <= 3;
            improvementFields.hidden = !needsImprovement;
            reasonInput.required = needsImprovement;
            adviceInput.required = needsImprovement;

            document.querySelectorAll(".star-rating label").forEach((label) => {
                const input = document.querySelector(`#${label.htmlFor}`);
                label.classList.toggle("is-selected", Number(input.value) <= Number(ratingInput.value));
            });
        });
    });

    anonymousInput.addEventListener("change", () => {
        identityFields.hidden = anonymousInput.checked;
        if (anonymousInput.checked) {
            identityFields.querySelectorAll("input").forEach((input) => {
                input.value = "";
            });
        }
    });

    reviewForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const formData = new FormData(reviewForm);
        const review = {
            rating: Number(formData.get("rating")),
            name: anonymousInput.checked ? "Anonymous" : (formData.get("name").trim() || "Customer"),
            address: anonymousInput.checked ? "" : formData.get("address").trim(),
            reason: formData.get("reason") || "",
            advice: formData.get("advice") || ""
        };
        reviews.unshift(review);

        try {
            localStorage.setItem(reviewsStorageKey, JSON.stringify(reviews));
            reviewStatus.textContent = "Thank you! Your review has been added below.";
        } catch (error) {
            console.error("Could not save the review.", error);
            reviewStatus.textContent = "Your review is shown below, but could not be saved in this browser.";
        }

        if (reviewList.querySelector(".review-empty")) {
            reviewList.querySelector(".review-empty").remove();
        }
        renderReview(review);
        updateReviewVisibility();
        reviewForm.reset();
        improvementFields.hidden = true;
        identityFields.hidden = false;
        reasonInput.required = false;
        adviceInput.required = false;
        document.querySelectorAll(".star-rating label").forEach((label) => label.classList.remove("is-selected"));
    });
}