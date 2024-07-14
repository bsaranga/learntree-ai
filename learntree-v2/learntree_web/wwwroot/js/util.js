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

export {
    elementVisibilityToggle,
    hideAllChildElements
}