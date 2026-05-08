function getStorage(key, fallback) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
}

function setStorage(key, value) {
    localStorage.setItem(key,JSON.stringify(value));
}