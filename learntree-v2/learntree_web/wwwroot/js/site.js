import { elementVisibilityToggle, hideAllChildElements } from './util.js';

document.getElementById("profile_icon").addEventListener("click", (event) => {
    event.stopPropagation();
    elementVisibilityToggle(document.getElementById("profile_dropdown"));
});

document.getElementById("profile_dropdown").addEventListener("click", (event) => {
    event.stopPropagation();
    elementVisibilityToggle(document.getElementById("profile_dropdown"));
});

document.addEventListener('click', function () {
    console.log('background click');
    hideAllChildElements(document.getElementById("overlay_container"));
});