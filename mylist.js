const mylistGrid = document.getElementById("mylist-grid");
const emptyState = document.getElementById("empty-state");

// Read saved movies from localStorage
function getMyList() {
    return JSON.parse(localStorage.getItem("cine-mylist") || "[]");
}

// Build a card with a remove button
function buildCard(movie) {
    const title = movie.title || movie.name;
    const year = (movie.release_date || movie.first_air_date || "").slice(0, 4);
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";
    return `
        <div class="movie-card" data-id="${movie.id}">
            <div class="card-poster">
                <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${title}" loading="lazy"/>
                <div class="card-overlay">
                    <div class="overlay-rating">⭐ ${rating}</div>
                    <button class="overlay-btn remove-btn" onclick="removeFromList(${movie.id})">✕ Remove</button>
                </div>
            </div>
            <div class="card-info">
                <div class="card-title">${title}</div>
                <div class="card-sub"><span>${year}</span></div>
            </div>
        </div>`;
}

// Render the saved list
function renderList() {
    const list = getMyList();
    if (list.length === 0) {
        mylistGrid.innerHTML = "";
        emptyState.style.display = "block";
    } else {
        emptyState.style.display = "none";
        mylistGrid.innerHTML = list.map(buildCard).join("");
    }
}

// Remove a movie from the list by ID
function removeFromList(id) {
    const list = getMyList().filter(movie => movie.id !== id);
    localStorage.setItem("cine-mylist", JSON.stringify(list));
    renderList();
}

// Render on page load
renderList();