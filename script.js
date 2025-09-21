// DOM Elements
const searchButton = document.getElementById("search-button");
const destinationInput = document.getElementById("destination-input");
const backButton = document.getElementById("back-button");
const loadingSpinner = document.getElementById("loading-spinner");
const contentCards = document.getElementById("content-cards");
const introCard = document.getElementById("intro-card");
const introTitle = document.getElementById("intro-title");
const introDescription = document.getElementById("intro-description");
const weatherCard = document.getElementById("weather-card");
const cityName = document.getElementById("city-name");
const weatherIcon = document.getElementById("weather-icon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const windSpeed = document.getElementById("wind-speed");
const humidity = document.getElementById("humidity");
const photoCarousel = document.getElementById("photo-carousel");
const photoCarouselContainer = document.getElementById(
	"photo-carousel-container"
);
const alertModal = document.getElementById("alert-modal");
const alertMessage = document.getElementById("alert-message");
const alertCloseBtn = document.getElementById("alert-close-btn");
const popularDestinationsSection = document.getElementById(
	"popular-destinations"
);

// API Keys
const UNSPLASH_ACCESS_KEY = "yEKVDE1_j6l5ka_q81KfZCx01i4G31ygXnmVbAvDD6A";
const OPENWEATHER_API_KEY = "da437d7e82b743233fbb8399b5a48b3d";

// Functions
const showAlert = (message) => {
	alertMessage.textContent = message;
	alertModal.classList.remove("hidden");
};

const hideAlert = () => {
	alertModal.classList.add("hidden");
};

const toggleLoading = (isLoading) => {
	loadingSpinner.classList.toggle("hidden", !isLoading);
	contentCards.classList.toggle("hidden", isLoading);
	photoCarouselContainer.classList.toggle("hidden", isLoading);
};

const displayError = (message) => {
	toggleLoading(false);
	showAlert(message);
};

const fetchWeather = async (city) => {
	const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
		city
	)}&appid=${OPENWEATHER_API_KEY}&units=metric`;
	const res = await fetch(url);
	if (!res.ok) {
		throw new Error(`Could not find weather data for "${city}".`);
	}
	return res.json();
};

const fetchPhotos = async (city) => {
	const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
		city
	)}&per_page=6&client_id=${UNSPLASH_ACCESS_KEY}`;
	const res = await fetch(url);
	if (!res.ok) {
		throw new Error(`Could not find photos for "${city}".`);
	}
	const data = await res.json();
	return data.results.map((photo) => photo.urls.regular);
};

const fetchWikipediaSummary = async (city) => {
	const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
		city
	)}`;
	try {
		const res = await fetch(url);
		if (!res.ok) {
			console.error("Wikipedia summary not found.");
			return null;
		}
		const data = await res.json();
		return data.extract;
	} catch (err) {
		console.error("Wikipedia API error:", err);
		return null;
	}
};

const displayContent = async (city) => {
	toggleLoading(true);
	backButton.classList.remove("hidden");
	popularDestinationsSection.classList.add("hidden");

	// Hide all content sections initially
	introCard.classList.add("hidden");
	weatherCard.classList.add("hidden");
	photoCarouselContainer.classList.add("hidden");
	photoCarousel.innerHTML = "";

	try {
		// Fetch all data concurrently
		const [weatherData, photoUrls, wikiSummary] = await Promise.all([
			fetchWeather(city),
			fetchPhotos(city),
			fetchWikipediaSummary(city),
		]);

		// Intro Card
		if (wikiSummary) {
			introDescription.textContent = wikiSummary;
			introCard.classList.remove("hidden");
		}

		// Weather Card
		if (weatherData) {
			cityName.textContent = weatherData.name;
			const iconCode = weatherData.weather[0].icon;
			weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
			temperature.textContent = `${Math.round(weatherData.main.temp)}°C`;
			description.textContent = weatherData.weather[0].description;
			windSpeed.textContent = `${weatherData.wind.speed} m/s`;
			humidity.textContent = `${weatherData.main.humidity}%`;
			weatherCard.classList.remove("hidden");
		}

		// Photos Carousel
		if (photoUrls.length > 0) {
			photoUrls.forEach((url) => {
				const slide = document.createElement("div");
				slide.className = "swiper-slide";
				slide.innerHTML = `<img src="${url}" alt="Photo of ${city}">`;
				photoCarousel.appendChild(slide);
			});
			photoCarouselContainer.classList.remove("hidden");

			// Initialize Swiper after content is loaded
			new Swiper(".mySwiper", {
				slidesPerView: 1,
				spaceBetween: 16,
				navigation: {
					nextEl: ".swiper-button-next",
					prevEl: ".swiper-button-prev",
				},
				breakpoints: {
					768: { slidesPerView: 2 },
					1024: { slidesPerView: 3 },
				},
			});
		}

		// If no sections were updated, show a message
		if (!wikiSummary && !weatherData && photoUrls.length === 0) {
			showAlert(
				`No information found for "${city}". Please try another city.`
			);
		}
	} catch (err) {
		displayError(err.message);
	} finally {
		toggleLoading(false);
		// Re-initialize Lucide icons after new content is added
		lucide.createIcons();
	}
};

const resetView = () => {
	backButton.classList.add("hidden");
	contentCards.classList.add("hidden");
	photoCarouselContainer.classList.add("hidden");
	popularDestinationsSection.classList.remove("hidden");
	destinationInput.value = "";
};

// Event Listeners
searchButton.addEventListener("click", () => {
	const destination = destinationInput.value.trim();
	if (destination) {
		displayContent(destination);
	} else {
		showAlert("Please enter a city name.");
	}
});

destinationInput.addEventListener("keydown", (event) => {
	if (event.key === "Enter") {
		event.preventDefault();
		searchButton.click();
	}
});

alertCloseBtn.addEventListener("click", hideAlert);

backButton.addEventListener("click", resetView);

const destinations = [
	{
		name: "Bali, Indonesia",
		description: "Discover lush landscapes & serene beaches.",
		image: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
	},
	{
		name: "Paris, France",
		description: "Experience the city of love & art.",
		image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1173&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
	},
	{
		name: "Dubai, UAE",
		description: "Explore a city of futuristic architecture & luxury.",
		image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
	},
	{
		name: "Tokyo, Japan",
		description:
			"Explore the bustling city with a blend of ancient and modern culture.",
		image: "https://images.unsplash.com/photo-1604928141064-207cea6f571f?q=80&w=1228&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
	},
	{
		name: "Cairo, Egypt",
		description: "Visit ancient pyramids and the Great Sphinx.",
		image: "https://images.unsplash.com/photo-1626692880062-35c360fb6afc?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
	},
	{
		name: "Rio de Janeiro, Brazil",
		description: "Enjoy vibrant culture and stunning natural landscapes.",
		image: "https://images.unsplash.com/photo-1518639192441-8fce0a366e2e?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
	},
];

const container = document.getElementById("popular-destinations");

destinations.forEach((destination) => {
	const card = document.createElement("div");
	card.className =
		"destination-card bg-white rounded-2xl shadow-xl p-4 flex flex-col items-center text-center";
	card.innerHTML = `
        <div class="h-40 w-full overflow-hidden rounded-xl mb-4">
            <img src="${destination.image}" alt="${destination.name}" class="w-full h-full object-cover"/>
        </div>
        <h3 class="text-xl font-semibold text-gray-800">${destination.name}</h3>
        <p class="text-gray-500 text-sm mt-1">${destination.description}</p>
    `;
	card.addEventListener("click", () => {
		destinationInput.value = destination.name.split(",")[0].trim();
		displayContent(destination.name);
	});
	container.appendChild(card);
});
