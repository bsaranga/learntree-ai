function elementVisibilityToggle(element) {
    if (element.classList.contains("opacity-0")) {
        element.classList.remove("opacity-0");
        element.classList.add("opacity-100");
    } else {
        element.classList.remove("opacity-100");
        element.classList.add("opacity-0");
    }
}

function hideAllChildElements(parentElement) {
    [...parentElement.children].forEach(element => {
        if (element.classList.contains("opacity-100")) {
            element.classList.remove("opacity-100");
            element.classList.add("opacity-0");
        }

        element.classList.add("opacity-0");
    });
}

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