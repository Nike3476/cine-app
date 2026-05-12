const BASE_URL = "https://api.themoviedb.org/3"
const API_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4NzdhNDRlNmUzMTg3ZTMzOGI0N2Q1YjI0OTI5NDhmYSIsIm5iZiI6MTc3Nzk2NjA4Mi44MjgsInN1YiI6IjY5Zjk5YzAyMDY2ZWU4Mjk3MTY0NjZjNSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.k-PbQdjRPFhcVX4aeJ70S2dZ_zwEfPIUSA0lrjLLT-4E"

const seriesGrid = document.getElementById("series-grid");
const searchInput = document.querySelector(".search-input");
const searchBtn = document.querySelector(".btn-search");
const pills = document.querySelectorAll(".genre-pill");

// Build a single series card
function buildCard(show) {
    if (!show.poster_path) return "";
    const title = show.name || show.title;
    const year = (show.first_air_date || "").slice(0, 4);
    const rating = show.vote_average ? show.vote_average.toFixed(1) : "N/A";
    return `
        <div class="movie-card">
            <div class="card-poster">
                <img src="https://image.tmdb.org/t/p/w500${show.poster_path}" alt="${title}" loading="lazy"/>
                <div class="card-overlay">
                    <div class="overlay-rating">⭐ ${rating}</div>
                    <button class="overlay-btn">▶ Play</button>
                </div>
            </div>
            <div class="card-info">
                <div class="card-title">${title}</div>
                <div class="card-sub"><span>${year}</span></div>
            </div>
        </div>`;
}

// Render series into grid
function renderSeries(shows) {
    seriesGrid.innerHTML = shows.map(buildCard).join("");
}

// Fetch trending or genre-filtered TV shows
async function fetchSeries(genreId = "") {
    const genreParam = genreId ? `&with_genres=${genreId}` : "";
    const response = await fetch(`${BASE_URL}/discover/tv?sort_by=popularity.desc${genreParam}`, {
        headers: { Authorization: `Bearer ${API_TOKEN}` }
    });
    const data = await response.json();
    renderSeries(data.results);
}

// Search TV shows
async function searchSeries(query) {
    const response = await fetch(`${BASE_URL}/search/tv?query=${query}`, {
        headers: { Authorization: `Bearer ${API_TOKEN}` }
    });
    const data = await response.json();
    renderSeries(data.results);
}

// Genre pill clicks
pills.forEach(pill => {
    pill.addEventListener("click", () => {
        pills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        fetchSeries(pill.dataset.id);
    });
});

// Search button shows input
searchBtn.addEventListener("click", () => {
    searchInput.style.display = "block";
    searchInput.focus();
});

// Enter key triggers search
searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && searchInput.value.trim()) {
        searchSeries(searchInput.value.trim());
    }
});

// Load popular series on page load
fetchSeries();