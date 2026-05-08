const favoritesContainer =document.getElementById('favoritesContainer');
const favoriteFish = getStorage('favoriteFish', []);


if (favoriteFish.length === 0) {
    favoritesContainer.innerHTML =
    '<h2>Go find you some fishies</h2>';
}

favoriteFish.forEach(
    async fish => {
    const card = document.createElement('div');
    card.classList.add('favorite-card');
    let image = '';
    let description = '';

    try {
        const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(fish.name)}`);
        const data =await response.json();
        image = data.thumbnail?.source || '';
        description = data.extract || '';

    } catch(error) {
        description = 'Failed to load fish.';
    }


    card.innerHTML = `
        <img src="${image}">
        <div class="favorite-card-content">
            <h2>${fish.name}</h2>
            <p>${description}</p>
        </div>`;

    favoritesContainer.appendChild(card);
});