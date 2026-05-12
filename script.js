const API_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4NzdhNDRlNmUzMTg3ZTMzOGI0N2Q1YjI0OTI5NDhmYSIsIm5iZiI6MTc3Nzk2NjA4Mi44MjgsInN1YiI6IjY5Zjk5YzAyMDY2ZWU4Mjk3MTY0NjZjNSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.k-PbQdjRPFhcVX4aeJ70S2dZ_zwEfPIUSA0lrjLLT-4"
// The base URL for all TMDB API requests
const BASE_URL = "https://api.themoviedb.org/3"

// Grab the movie grid div where all cards will be injected
const movieGrid = document.querySelector(".movie-grid");
// Grab the search input field (hidden by default)
const search = document.querySelector(".search-input");
// Grab the search button in the navbar
const button = document.querySelector(".btn-search");
// Grab the hero title element
const heroTitle = document.querySelector(".hero-title");
// Grab the rating element in the hero
const rating = document.querySelector(".rating");
// Grab the hero description element
const description = document.querySelector(".hero-desc");
// Grab the hero background div
const heroBg = document.querySelector(".hero-bg");

// This function fetches trending movies from TMDB and renders them
async function fetchTrending() {
    // Go to TMDB's trending endpoint and wait for the response
    // We pass the Authorization header so TMDB knows we're allowed
    const response = await fetch(`${BASE_URL}/trending/movie/week`, {
        headers: {
            Authorization: `Bearer ${API_TOKEN}`
        }
    });
    // Open the sealed response and convert it to usable JSON data
    const data = await response.json()

    // Store the first movie in the results array
    const firstMovie = data.results[0];

    // Update the hero title with the real movie title from TMDB
    heroTitle.textContent = firstMovie.title;
    // Update the hero rating with the real vote average
    rating.textContent = firstMovie.vote_average;
    // Update the hero description with the real movie overview
    description.textContent = firstMovie.overview;
    // Update the hero background with the real backdrop image
    // We keep the two gradients for the dark overlay effect
    // and add the real TMDB backdrop image at the end
    heroBg.style.background = `
        linear-gradient(to right, rgba(8,8,8,.95) 38%, rgba(8,8,8,.3) 70%, rgba(8,8,8,.1) 100%),
        linear-gradient(to top, rgba(8,8,8,1) 0%, rgba(8,8,8,.2) 40%, transparent 60%),
        url('https://image.tmdb.org/t/p/original${firstMovie.backdrop_path}') center/cover no-repeat`;

    // Loop through every movie in the results array
    data.results.forEach(movie => {
        // Skip movies that don't have a poster image
        if(!movie.poster_path) return;
        // Build the card HTML using real movie data and inject it into the grid
        movieGrid.innerHTML += `
            <div class="movie-card">
                <div class="card-poster">
                    <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title}"/>
                    <div class="card-overlay">
                        <div class="overlay-rating">⭐ ${movie.vote_average.toFixed(1)}</div>
                        <button class="overlay-btn">▶ Play</button>
                    </div>
                </div>
                <div class="card-info">
                    <div class="card-title">${movie.title}</div>
                    <div class="card-sub">
                        <span>${movie.release_date.slice(0, 4)}</span>
                    </div>
                </div>
            </div>`
    });
}

// Call fetchTrending so it runs as soon as the page loads
fetchTrending();

// Listen for a click on the search button
button.addEventListener("click", () => {
    // When clicked, make the hidden search input visible
    search.style.display = "block";
})

// Listen for any key pressed inside the search input
search.addEventListener("keydown", (event) => {
    // Only do something if the key pressed was Enter
    if(event.key === "Enter") {
        // Grab what the user typed
        const query = search.value;
        // Pass it to the searchMovies function
        searchMovies(query);
    }
})

// This function searches TMDB based on what the user typed
async function searchMovies(query) {
    // Fetch from TMDB's search endpoint, passing the query in the URL
    const response = await fetch(`${BASE_URL}/search/multi?query=${query}`, {
        headers: {
            Authorization: `Bearer ${API_TOKEN}`
        }
    });
    // Convert the response to JSON
    const data = await response.json();
    // Clear the grid before rendering new results
    movieGrid.innerHTML = "";
    // Loop through results and build cards exactly like fetchTrending does
    data.results.forEach(movie => {
        if(!movie.poster_path) return;
        movieGrid.innerHTML += `
            <div class="movie-card">
                <div class="card-poster">
                    <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title || movie.name}"/>
                    <div class="card-overlay">
                        <div class="overlay-rating">⭐ ${movie.vote_average.toFixed(1)}</div>
                        <button class="overlay-btn">▶ Play</button>
                    </div>
                </div>
                <div class="card-info">
                    <div class="card-title">${movie.title || movie.name}</div>
                    <div class="card-sub">
                        <span>${(movie.release_date || movie.first_air_date || "").slice(0, 4)}</span>
                    </div>
                </div>
            </div>`
    });
}