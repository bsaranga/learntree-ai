function elementVisibilityToggle(element) {
    if (element.classList.contains("invisible")) {
        element.classList.remove("invisible");
        element.classList.add("visible");
    } else {
        element.classList.remove("visible");
        element.classList.add("invisible");
    }
}

document.getElementById("profile_icon").addEventListener("click", (event) => {
    elementVisibilityToggle(document.getElementById("profile_dropdown"));
});

document.getElementById("profile_dropdown").addEventListener("click", (event) => {
    elementVisibilityToggle(document.getElementById("profile_dropdown"));
});