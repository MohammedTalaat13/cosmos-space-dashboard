// Sidebar
var sidebarToggle = document.getElementById("sidebar-toggle");
var sidebar = document.getElementById("sidebar");
var navbar = document.getElementById("nav");
var navLinks = document.querySelectorAll("nav > .nav-link");
var sections = document.querySelectorAll(".app-section");
var sidebarOverlay = document.createElement("div");

sidebarOverlay.classList.add("sidebar-overlay");

var activeNavStyles = ["bg-blue-500/10", "text-blue-400"];
var inactiveNavStyles = ["text-slate-300", "hover:bg-slate-800"];

function closeSidebar(){
    sidebar.classList.remove("sidebar-open");

    if(document.body.contains(sidebarOverlay)){
        document.body.removeChild(sidebarOverlay);
    }
}

sidebarToggle.addEventListener("click", function(){
    sidebar.classList.add("sidebar-open");
    document.body.appendChild(sidebarOverlay);
});

sidebarOverlay.addEventListener("click", closeSidebar);

navbar.addEventListener("click", function(e){
    var navLink = e.target.closest(".nav-link");

    if(!navLink){
        return;
    }

    var sectionName = navLink.getAttribute("data-section");
    var selectedSection = document.getElementById(sectionName);

    if(!selectedSection){
        return;
    }

    for(var i = 0; i < sections.length; i++){
        sections[i].classList.add("hidden");
        navLinks[i].classList.add(inactiveNavStyles[0], inactiveNavStyles[1]);
        navLinks[i].classList.remove(activeNavStyles[0], activeNavStyles[1]);
    }

    selectedSection.classList.remove("hidden");
    navLink.classList.remove(inactiveNavStyles[0], inactiveNavStyles[1]);
    navLink.classList.add(activeNavStyles[0], activeNavStyles[1]);

    closeSidebar();
});


// Today in Space
var apodImage = document.getElementById("apod-image");
var apodVideo = document.getElementById("apod-video");
var apodTitle = document.getElementById("apod-title");
var apodExplanation = document.getElementById("apod-explanation");
var apodDate = document.getElementById("apod-date");
var apodDateDetail = document.getElementById("apod-date-detail");
var apodDateInfo = document.getElementById("apod-date-info");
var apodDateInput = document.getElementById("apod-date-input");
var apodDateWrapper = apodDateInput.parentElement;
var apodCopyright = document.getElementById("apod-copyright");
var apodMediaType = document.getElementById("apod-media-type");
var apodLoading = document.getElementById("apod-loading");
var apodFullResolutionButton = document.getElementById("apod-full-resolution");
var apodFullResolutionUrl = "";
var nasaApiKey = "T9PfMnJTnbkcTJWTzNJ66NnbjKGFdmfTM9Tq6hfh";
var today = new Date();
var todayDate = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

apodDateInput.value = todayDate;
apodDateInput.max = todayDate;
apodDateWrapper.setAttribute("data-date", today.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
}));

function fetchWithCache(url, cacheName, cacheTime){
    var savedData = null;

    try {
        savedData = JSON.parse(localStorage.getItem(cacheName));
    } catch(error) {
        savedData = null;
    }

    if(savedData && Date.now() - savedData.savedAt < cacheTime){
        return Promise.resolve(savedData.data);
    }

    return fetch(url)
        .then(function(response){
            if(!response.ok){
                var requestError = new Error("API request failed");
                requestError.status = response.status;
                throw requestError;
            }

            return response.json();
        })
        .then(function(data){
            try {
                localStorage.setItem(cacheName, JSON.stringify({
                    data: data,
                    savedAt: Date.now()
                }));
            } catch(error) {
                // Keep using the data if browser storage is full.
            }

            return data;
        })
        .catch(function(error){
            if(savedData){
                return savedData.data;
            }

            throw error;
        });
}

function getApod(date){
    var selectedDate = date || todayDate;
    var dateCode = selectedDate.substring(2).replace(/-/g, "");
    var apodUrl = "https://science.nasa.gov/wp-json/wp/v2/apod-basic/" + dateCode;
    var cacheName = "cosmos-apod-" + selectedDate;

    apodUrl += "?api_key=" + nasaApiKey + "&_embed";
    apodLoading.classList.remove("hidden");

    fetchWithCache(apodUrl, cacheName, 24 * 60 * 60 * 1000)
        .then(function(data){
            var picture = data;

            if(Array.isArray(data)){
                picture = data[0];
            }

            var pictureTitle = picture.title;
            if(pictureTitle && pictureTitle.rendered){
                pictureTitle = pictureTitle.rendered;
            }

            var pictureExplanation = picture.explanation;
            if(!pictureExplanation && picture.excerpt){
                if(picture.excerpt.rendered){
                    pictureExplanation = picture.excerpt.rendered.replace(/<[^>]*>/g, "");
                } else {
                    pictureExplanation = picture.excerpt;
                }
            }

            var mediaType = picture.media_type || "image";
            var imageUrl = picture.hdurl || "";
            var videoUrl = "";

            if(picture._embedded && picture._embedded["wp:featuredmedia"] && !imageUrl){
                imageUrl = picture._embedded["wp:featuredmedia"][0].source_url;
            }

            if(picture.basic_html && typeof picture.basic_html === "string"){
                var videoMatch = picture.basic_html.match(/src=["']([^"']+)["']/);
                if(videoMatch){
                    videoUrl = videoMatch[1];
                }
            }

            apodTitle.innerText = pictureTitle || "Astronomy Picture of the Day";
            apodExplanation.innerText = pictureExplanation || "No description is available for this picture.";
            apodCopyright.innerText = picture.copyright || picture.credit ? "© " + (picture.copyright || picture.credit) : "© NASA";
            apodMediaType.innerText = mediaType;
            apodFullResolutionUrl = imageUrl || videoUrl || picture.permalink;

            if(mediaType === "video" || mediaType === "iframe"){
                apodImage.classList.add("hidden");
                apodVideo.src = videoUrl || picture.permalink || picture.url;
                apodVideo.classList.remove("hidden");
            } else {
                apodVideo.src = "";
                apodVideo.classList.add("hidden");
                apodImage.src = imageUrl || picture.url;
                apodImage.classList.remove("hidden");
            }

            var apodDateValue = picture.date || selectedDate;
            var pictureDate = new Date(apodDateValue + "T00:00:00");
            var longDate = pictureDate.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric"
            });
            var shortDate = pictureDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
            });

            apodDate.innerText = "Astronomy Picture of the Day - " + longDate;
            apodDateDetail.innerText = longDate;
            apodDateInfo.innerText = longDate;
            apodDateInput.value = selectedDate;
            apodDateWrapper.setAttribute("data-date", shortDate);
        })
        .catch(function(error){
            if(error.status === 429){
                apodTitle.innerText = "NASA request limit reached";
                apodExplanation.innerText = "Please try again later.";
            } else if(error.status === 503){
                apodTitle.innerText = "NASA is temporarily unavailable";
                apodExplanation.innerText = "Please try again shortly.";
            } else {
                apodTitle.innerText = "Could not load today's picture";
                apodExplanation.innerText = "Please check your internet connection and try again.";
            }
        })
        .finally(function(){
            apodLoading.classList.add("hidden");
        });
}

getApod();

document.getElementById("load-date-btn").addEventListener("click", function(){
    if(apodDateInput.value){
        getApod(apodDateInput.value);
    }
});

document.getElementById("today-apod-btn").addEventListener("click", function(){
    getApod(todayDate);
});

apodFullResolutionButton.addEventListener("click", function(){
    if(apodFullResolutionUrl){
        window.open(apodFullResolutionUrl, "_blank");
    }
});


// Upcoming launches
var launchesGrid = document.getElementById("launches-grid");
var launchesCount = document.getElementById("launches-count");
var launchesCountMobile = document.getElementById("launches-count-mobile");
var launchesUrl = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";

fetchWithCache(launchesUrl, "cosmos-upcoming-launches", 30 * 60 * 1000)
    .then(function(data){
        launchesGrid.innerHTML = "";

        for(var i = 0; i < data.results.length; i++){
            var launch = data.results[i];
            var launchDate = new Date(launch.net).toLocaleString();
            var launchAgency = "Agency not available";

            if(launch.launch_service_provider){
                launchAgency = launch.launch_service_provider.name;
            }

            var launchCard = document.createElement("div");
            launchCard.className = "bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden p-5";
            launchCard.innerHTML =
                '<div class="mb-3">' +
                    '<h4 class="font-bold text-lg mb-2">' + launch.name + '</h4>' +
                    '<p class="text-sm text-slate-400">' + launchAgency + '</p>' +
                '</div>' +
                '<p class="text-sm text-slate-300 mb-2">' +
                    '<i class="fas fa-calendar text-slate-500 mr-2"></i>' + launchDate +
                '</p>' +
                '<p class="text-sm text-slate-400">' + launch.status.name + '</p>';

            launchesGrid.appendChild(launchCard);
        }

        launchesCount.innerText = data.results.length + " Launches";
        launchesCountMobile.innerText = data.results.length;
    })
    .catch(function(){
        launchesGrid.innerHTML = '<p class="text-slate-400">Could not load launches. Please try again later.</p>';
    });


// Planets
var planetsGrid = document.getElementById("planets-grid");
var planetCards = document.querySelectorAll(".planet-card");
var comparisonTable = document.getElementById("planet-comparison-tbody");
var planets = [];
var selectedPlanetName = "earth";
var planetsUrl = "https://solar-system-opendata-proxy.vercel.app/api/planets";

fetch(planetsUrl)
    .then(function(response){
        if(!response.ok){
            throw new Error("Could not load planets");
        }

        return response.json();
    })
    .then(function(data){
        var planetResults = data;

        if(data.bodies){
            planetResults = data.bodies;
        } else if(data.planets){
            planetResults = data.planets;
        } else if(data.data && Array.isArray(data.data)){
            planetResults = data.data;
        }

        if(!Array.isArray(planetResults)){
            throw new Error("Planet list was not found");
        }

        planets = planetResults.filter(function(planet){
            return planet.isPlanet !== false;
        });

        for(var i = 0; i < planets.length; i++){
            if(!planets[i].englishName){
                planets[i].englishName = planets[i].name;
            }
        }

        updatePlanetCards();
        updateComparisonTable();
        showPlanetDetails(selectedPlanetName);
    })
    .catch(function(){
        document.getElementById("planet-detail-description").innerText =
            "Could not load planet information. Please try again later.";
    });

function updatePlanetCards(){
    for(var i = 0; i < planetCards.length; i++){
        var cardName = planetCards[i].getAttribute("data-planet-id");

        for(var j = 0; j < planets.length; j++){
            if(planets[j].englishName.toLowerCase() === cardName){
                var distance = planets[j].semimajorAxis / 149597870;
                planetCards[i].querySelector("p").innerText = distance.toFixed(2) + " AU";
            }
        }
    }
}

function updateComparisonTable(){
    var planetRows = comparisonTable.querySelectorAll("tr");

    for(var i = 0; i < planetRows.length; i++){
        var row = planetRows[i];
        var planetName = row.cells[0].innerText.trim().toLowerCase();

        for(var j = 0; j < planets.length; j++){
            var planet = planets[j];

            if(planet.englishName.toLowerCase() === planetName){
                var massInEarths = "N/A";

                if(planet.mass){
                    var mass = planet.mass.massValue * Math.pow(10, planet.mass.massExponent);
                    massInEarths = (mass / 5.972e24).toFixed(3);
                }

                row.cells[1].innerText = (planet.semimajorAxis / 149597870).toFixed(2);
                row.cells[2].innerText = (planet.meanRadius * 2).toLocaleString();
                row.cells[3].innerText = massInEarths;
                row.cells[4].innerText = planet.sideralOrbit + " days";
                row.cells[5].innerText = planet.moons ? planet.moons.length : 0;
            }
        }
    }
}

planetsGrid.addEventListener("click", function(e){
    var selectedCard = e.target.closest(".planet-card");

    if(!selectedCard){
        return;
    }

    selectedPlanetName = selectedCard.getAttribute("data-planet-id");

    if(planets.length === 0){
        document.getElementById("planet-detail-name").innerText =
            selectedCard.querySelector("h4").innerText;
        document.getElementById("planet-detail-description").innerText =
            "Loading planet information...";
        return;
    }

    showPlanetDetails(selectedPlanetName);
});

function showPlanetDetails(planetName){
    for(var i = 0; i < planets.length; i++){
        var planet = planets[i];

        if(planet.englishName.toLowerCase() === planetName){
            document.getElementById("planet-detail-name").innerText = planet.englishName;
            document.getElementById("planet-distance").innerText =
                (planet.semimajorAxis / 149597870).toFixed(2) + " AU";
            document.getElementById("planet-radius").innerText =
                planet.meanRadius.toLocaleString() + " km";
            document.getElementById("planet-gravity").innerText = planet.gravity + " m/s²";
            document.getElementById("planet-orbital-period").innerText = planet.sideralOrbit + " days";
            document.getElementById("planet-rotation").innerText = planet.sideralRotation + " hours";
            document.getElementById("planet-moons").innerText = planet.moons ? planet.moons.length : 0;
            document.getElementById("planet-density").innerText = planet.density + " g/cm³";
            document.getElementById("planet-body-type").innerText = planet.bodyType || "Planet";
            document.getElementById("planet-perihelion").innerText = planet.perihelion.toLocaleString() + " km";
            document.getElementById("planet-aphelion").innerText = planet.aphelion.toLocaleString() + " km";
            document.getElementById("planet-eccentricity").innerText = planet.eccentricity;
            document.getElementById("planet-inclination").innerText = planet.inclination + "°";
            document.getElementById("planet-temp").innerText = planet.avgTemp + " K";
            document.getElementById("planet-escape").innerText = (planet.escape / 1000).toFixed(2) + " km/s";
            document.getElementById("planet-detail-description").innerText =
                planet.englishName + " is one of the planets in our solar system. The information below comes from Solar System OpenData.";
            document.getElementById("planet-detail-image").src = "./assets/images/" + planetName + ".png";
            document.getElementById("planet-axial-tilt").innerText = planet.axialTilt + "°";

            if(planet.mass){
                document.getElementById("planet-mass").innerText =
                    planet.mass.massValue + " × 10^" + planet.mass.massExponent + " kg";
            }

            if(planet.vol){
                document.getElementById("planet-volume").innerText =
                    planet.vol.volValue + " × 10^" + planet.vol.volExponent + " km³";
            }
        }
    }
}
