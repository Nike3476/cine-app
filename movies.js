const BASE_URL = "https://api.themoviedb.org/3"
const API_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4NzdhNDRlNmUzMTg3ZTMzOGI0N2Q1YjI0OTI5NDhmYSIsIm5iZiI6MTc3Nzk2NjA4Mi44MjgsInN1YiI6IjY5Zjk5YzAyMDY2ZWU4Mjk3MTY0NjZjNSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.k-PbQdjRPFhcVX4aeJ70S2dZ_zwEfPIUSA0lrjLLT-4"

const moviesGrid = document.getElementById("movies-grid");
const searchInput = document.querySelector(".search-input");
const searchBtn = document.querySelector(".btn-search");
const pills = document.querySelectorAll(".genre-pill");

// Build a single movie card
function buildCard(movie) {
    if (!movie.poster_path) return "";
    const title = movie.title || movie.name;
    const year = (movie.release_date || "").slice(0, 4);
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";
    return `
        <div class="movie-card">
            <div class="card-poster">
                <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${title}" loading="lazy"/>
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

// Render a list of movies into the grid
function renderMovies(movies) {
    moviesGrid.innerHTML = movies.map(buildCard).join("");
}

// Fetch popular movies, optionally filtered by genre
async function fetchMovies(genreId = "") {
    const genreParam = genreId ? `&with_genres=${genreId}` : "";
    const response = await fetch(`${BASE_URL}/discover/movie?sort_by=popularity.desc${genreParam}`, {
        headers: { Authorization: `Bearer ${API_TOKEN}` }
    });
    const data = await response.json();
    renderMovies(data.results);
}

// Fetch movies matching search query
async function searchMovies(query) {
    const response = await fetch(`${BASE_URL}/search/movie?query=${query}`, {
        headers: { Authorization: `Bearer ${API_TOKEN}` }
    });
    const data = await response.json();
    renderMovies(data.results);
}

// Genre pill clicks
pills.forEach(pill => {
    pill.addEventListener("click", () => {
        pills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        fetchMovies(pill.dataset.id);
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
        searchMovies(searchInput.value.trim());
    }
});

// Load popular movies on page load
fetchMovies();