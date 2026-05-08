const ocean = document.getElementById('ocean');

const popupImage = document.getElementById('popupImage');
const popupName = document.getElementById('popupName');
const popupFact = document.getElementById('popupFact');

const favoriteBtn = document.getElementById('favoriteBtn');
const discoverCount = document.getElementById('discoverCount');
const totalFish = document.getElementById('totalFish');
const recentFishDiv = document.getElementById('recentFish');

const fishSearch = document.getElementById('fishSearch');
const searchBtn = document.getElementById('searchBtn');

let discoveredFish = getStorage('discoveredFish', []);
let favoriteFish = getStorage('favoriteFish', []);
let recentFish = getStorage('recentFish', []);

let currentFish = null;

const FISH_ON_SCREEN = 5;

totalFish.innerText = fishDatabase.length;

updateDiscoveryCounter();
updateRecentFish();

function createFishSprite() {

    const fish = document.createElement('div');
    fish.classList.add('fish');
    fish.innerHTML = '🐟';

    const startY = Math.random() * (ocean.clientHeight - 50);
    fish.style.top = startY + 'px';

    const startX = ocean.clientWidth + 80;
    fish.style.left = startX + 'px';

    ocean.appendChild(fish);

    let posX = startX;
    const speed = 1 + Math.random() * 2;

    function swim() {

        posX -= speed;

        fish.style.left = posX + 'px';
        fish.style.top =
            startY + Math.sin(posX * 0.01) * 10 + 'px';
        if (posX < -120) {
            fish.remove();
            createFishSprite();
            return;
        }
        requestAnimationFrame(swim);
    }

    swim();

    fish.addEventListener('click', async () => {
        fish.remove();
        await discoverRandomFish();
        setTimeout(createFishSprite, 1000);
    });
}

async function discoverRandomFish(selectedFish = null) {

    let fish;

    if (selectedFish) {
        fish = selectedFish;
    } else {
        let availableFish =
            fishDatabase.filter(f => !discoveredFish.includes(f.name));

        if (availableFish.length === 0) {
            alert('You discovered every fish!');
            discoveredFish = [];
            setStorage('discoveredFish', discoveredFish);
            availableFish = fishDatabase;
        }

        fish = availableFish[
            Math.floor(Math.random() * availableFish.length)
        ];

        discoveredFish.push(fish.name);
        setStorage('discoveredFish', discoveredFish);

        recentFish.unshift(fish.name);
        recentFish = recentFish.slice(0, 5);
        setStorage('recentFish', recentFish);

        updateDiscoveryCounter();
        updateRecentFish();
    }

    currentFish = fish;

    popupName.innerText = fish.name;
    popupFact.innerText = 'Loading fish information...';

    try {
        const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(fish.name)}`);

        if (!response.ok) throw new Error("No page found");

        const data = await response.json();

        popupFact.innerText = data.extract || 'No information found.';

        if (data.thumbnail) {
            popupImage.src = data.thumbnail.source;
        }

    } catch (error) {
        popupFact.innerText = 'Failed to load fish data.';
    }
}

function updateDiscoveryCounter() {
    discoverCount.innerText = discoveredFish.length;
}

function updateRecentFish() {

    recentFishDiv.innerHTML = '';

    recentFish.forEach(name => {

        const button = document.createElement('button');
        button.classList.add('recent-tag');
        button.innerText = name;

        button.addEventListener('click', () => {
            const selectedFish = fishDatabase.find(f => f.name === name);
            discoverRandomFish(selectedFish);
        });
        recentFishDiv.appendChild(button);
    });
}

favoriteBtn.addEventListener('click', () => {
    if (!currentFish) return;

    const exists = favoriteFish.find(f => f.name === currentFish.name);

    if (!exists) {
        favoriteFish.push(currentFish);
        setStorage('favoriteFish', favoriteFish);
        alert('Fish added to favorites!');
    }
});


for (let i = 0; i < FISH_ON_SCREEN; i++) {
    setTimeout(createFishSprite, i * 800);
}

searchBtn.addEventListener('click', async () => {

    const query = fishSearch.value.trim();
    if (!query) return;

    const exists = fishDatabase.find(f => f.name.toLowerCase() === query.toLowerCase());

    searchResult.innerHTML = '<p>Searching...</p>';

    try {

        const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
        const data = await response.json();

        searchResult.innerHTML = 
            `<h2>${query}</h2>

                ${
                    exists
                        ? '<p>This fish already exists in the database.</p>' : '<p></p>'
                }

                <p>${data.extract || 'No information found.'}</p>

                ${
                    data.thumbnail
                        ? `<img src="${data.thumbnail.source}">`
                        : ''
            }`;

    } catch (error) {
        searchResult.innerHTML ='<p>Failed to search fish.</p>';
    }
});