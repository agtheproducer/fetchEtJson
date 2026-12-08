// Import everything from dom.js under the name "dom" (dom.getNode, dom.cloneTemplate, ...)
import * as dom from './utils/dom.js';
// Import everything from fetch.js under the name "api" (api.loadJson, api.loadJsonUrls)
import * as api from './utils/fetch.js';

// Main function. "async" is required because it uses "await" inside.
async function init(){
    let data;                                                 // empty box, declared before try so both branches can fill it
try {
    data = await api.loadJson('https://chabloz.eu/sw/films'); // try the teacher's mirror first, wait for the JSON
} catch (error) {                                             // if the mirror fails (network error)...
    data = await api.loadJson('https://swapi.dev/api/films/');// ...fall back on the original SWAPI
}
    const movies = data.results;                              // STEP 1: keep only the "results" array (the 7 films)
    movies.sort((a, b) => a.episode_id - b.episode_id);       // STEP 2: sort by episode (negative result = a goes first)
    
    const moviesContainer = dom.getNode('#movies'); // This finds the empty div on the page and keeps it in moviesContainer.

    for (const movie of movies) {                             // STEP 3: for each film, in episode order...
        const movieNode = dom.cloneTemplate('#movie-template');                 // A: copy the empty <article> card from the template

        dom.getNode('.movie-episode', movieNode).textContent = movie.episode_id; // B: write the episode number into this card's <span>
        dom.getNode('.movie-name', movieNode).textContent = movie.title;         // B: write the title into this card's <h2>

        movieNode.dataset.movieId = movie.episode_id;         // C: add data-movie-id="4" to the <article> (used in Part 2 to know which film was clicked)

        planetUrlsByMovie.set(movie.episode_id, movie.planets); // D: save this film's planet URLs under its episode number (crashes for now, see ⚠️)

        moviesContainer.append(movieNode); // put the movie inside the div at the end.                              // debug: print the finished card in the console
  }
  dom.on('.btn-planets', 'click', loadPlanets);
}
async function loadPlanets(button) {
    const movieNode = button.closest('.movie');                      // the clicked film's <article>
    const planetsList = dom.getNode('.planets', movieNode);          // its <ul class="planets">

    // Part 3: already loaded? Just show/hide, no new request
    if (planetsList.children.length > 0) {
        planetsList.hidden = !planetsList.hidden;                    // flip: shown ↔ hidden
        return;                                                      // stop here, skip the loading below
    }

    // First click: load everything (Part 2, unchanged)
    button.disabled = true;

    const movieId = Number(movieNode.dataset.movieId);
    const urls = planetUrlsByMovie.get(movieId);
    const planets = await api.loadJsonUrls(urls);
    planets.sort((a, b) => a.name.localeCompare(b.name));

    for (const planet of planets) {
        const planetNode = dom.cloneTemplate('#planet-template');
        dom.getNode('.planet-name', planetNode).textContent = planet.name;
        dom.getNode('.planet-climate', planetNode).textContent = planet.climate;
        dom.getNode('.planet-diameter', planetNode).textContent = planet.diameter;
        planetsList.append(planetNode);
    }

    button.disabled = false;
}
// ---------- PART 5: theme (light / dark) ----------

// Apply a theme: sets data-theme on <body> (the CSS does the rest) and saves it
function applyTheme(theme) {
    document.body.dataset.theme = theme;             // <body data-theme="dark"> or "light"
    localStorage.setItem('theme', theme);            // remember it for the next visit
}

// Switch to the opposite of the current theme
function toggleTheme() {
    const current = document.body.dataset.theme;
    applyTheme(current === 'dark' ? 'light' : 'dark');
}

// On page load: use the saved theme, or "light" the first time
applyTheme(localStorage.getItem('theme') ?? 'light');

// Connect the 🌙/☀️ button
dom.on('#theme-toggle', 'click', toggleTheme);

const planetUrlsByMovie = new Map();
init();                                                       // run init. Without this line, nothing happens