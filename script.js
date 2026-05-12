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
            <div class="movie-card" onclick="openModal(${movie.id})">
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
            <div class="movie-card" onclick="openModal(${movie.id})">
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

// Grab all genre pills from the page
const pills = document.querySelectorAll(".genre-pill");

// Loop through every pill and add a click listener to each one
pills.forEach(pill => {
    pill.addEventListener("click", () => {
        // Remove active class from all pills first
        pills.forEach(p => p.classList.remove("active"));
        // Add active class to the pill that was clicked
        pill.classList.add("active");
        // Fetch movies for that genre using the data-id attribute
        fetchByGenre(pill.dataset.id);
    });
});

// This function fetches movies by genre ID
// If no genre ID (All pill), it fetches trending instead
async function fetchByGenre(genreId) {
    // If genreId exists use discover endpoint, otherwise use trending
    const url = genreId 
        ? `${BASE_URL}/discover/movie?with_genres=${genreId}`
        : `${BASE_URL}/trending/movie/week`;
    
    // Fetch from whichever URL was chosen above
    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${API_TOKEN}` }
    });
    // Convert response to usable JSON
    const data = await response.json();
    // Clear the grid before rendering new results
    movieGrid.innerHTML = "";
    // Loop through results and build cards
    data.results.forEach(movie => {
        // Skip movies with no poster
        if(!movie.poster_path) return;
        // Build and inject the card
        movieGrid.innerHTML += `
            <div class="movie-card" onclick="openModal(${movie.id})">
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
                        <span>${(movie.release_date || "").slice(0, 4)}</span>
                    </div>
                </div>
            </div>`
    });
}

// Grab the modal elements
const modal = document.getElementById("modal");
const modalClose = document.getElementById("modal-close");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalTitle = document.getElementById("modal-title");
const modalMeta = document.getElementById("modal-meta");
const modalDesc = document.getElementById("modal-desc");
const modalTrailer = document.getElementById("modal-trailer");

// Close modal when X is clicked
modalClose.addEventListener("click", () => {
    modal.classList.remove("active");
    modalTrailer.innerHTML = "";
});

// Close modal when clicking outside the content
modal.addEventListener("click", (e) => {
    if(e.target === modal) {
        modal.classList.remove("active");
        modalTrailer.innerHTML = "";
    }
});

// Fetch full movie details and open modal
async function openModal(movieId) {
    // Fetch movie details and videos at the same time
    const [detailsRes, videosRes] = await Promise.all([
        fetch(`${BASE_URL}/movie/${movieId}`, {
            headers: { Authorization: `Bearer ${API_TOKEN}` }
        }),
        fetch(`${BASE_URL}/movie/${movieId}/videos`, {
            headers: { Authorization: `Bearer ${API_TOKEN}` }
        })
    ]);

    const details = await detailsRes.json();
    const videos = await videosRes.json();

    // Find the YouTube trailer
    const trailer = videos.results.find(v => v.type === "Trailer" && v.site === "YouTube");

    // Populate the modal with real data
    modalBackdrop.style.backgroundImage = `url('https://image.tmdb.org/t/p/original${details.backdrop_path}')`;
    modalTitle.textContent = details.title;
    modalDesc.textContent = details.overview;
    modalMeta.innerHTML = `
        <span class="rating">⭐ ${details.vote_average.toFixed(1)}</span>
        <span>${details.release_date?.slice(0,4)}</span>
        <span>${details.runtime} min</span>
        <span>${details.genres?.map(g => g.name).join(", ")}</span>
    `;

    // Embed trailer if found
    if(trailer) {
        modalTrailer.innerHTML = `
            <iframe src="https://www.youtube.com/embed/${trailer.key}" allowfullscreen></iframe>
        `;
    } else {
        modalTrailer.innerHTML = `<p style="color:var(--muted)">No trailer available.</p>`;
    }

    // Show the modal
    modal.classList.add("active");
}

// Grab the AI input and button
const aiInput = document.querySelector(".ai-input");
const aiBtn = document.querySelector(".ai-btn");

// When the button is clicked, send the user's preference to Gemini
aiBtn.addEventListener("click", async () => {
    const preference = aiInput.value.trim();
    if (!preference) return;

    // Change button text to show loading
    aiBtn.textContent = "Finding...";

    // Send the preference to Gemini
    const geminiResponse = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyCeiF6DhWR2eomBdX7cLX1qWaw3EZRH2Sw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: `You are a movie recommendation assistant. The user wants: "${preference}". 
                    Return ONLY a valid JSON object with these TMDB discover API parameters, nothing else, no markdown:
                    {
                        "with_genres": "genre_id or empty string",
                        "sort_by": "popularity.desc or vote_average.desc",
                        "vote_average.gte": number between 0-10 or 0,
                        "with_keywords": "keyword or empty string"
                    }`
                }]
            }]
        })
    });

    const geminiData = await geminiResponse.json();
    
    // Extract the text response from Gemini
    const text = geminiData.candidates[0].content.parts[0].text;
    
    // Parse the JSON Gemini returned
    try {
    const params = JSON.parse(text.replace(/```json|```/g, "").trim());
    
    let url = `${BASE_URL}/discover/movie?sort_by=${params.sort_by}`;
    if (params["with_genres"]) url += `&with_genres=${params["with_genres"]}`;
    if (params["vote_average.gte"]) url += `&vote_average.gte=${params["vote_average.gte"]}`;

    const tmdbResponse = await fetch(url, {
        headers: { Authorization: `Bearer ${API_TOKEN}` }
    });
    const tmdbData = await tmdbResponse.json();

    movieGrid.innerHTML = "";
    tmdbData.results.forEach(movie => {
        if (!movie.poster_path) return;
        movieGrid.innerHTML += `
            <div class="movie-card" onclick="openModal(${movie.id})">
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
                        <span>${(movie.release_date || "").slice(0, 4)}</span>
                    </div>
                </div>
            </div>`;
    });
} catch(err) {
    alert("AI is busy right now, try again in a moment.");
}

aiBtn.textContent = "Find Films";
});