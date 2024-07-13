document.addEventListener("clearOverlay", () => {
    document.getElementById("overlay_container").innerHTML = "";
});

document.getElementById("profile_icon").addEventListener("htmx:configRequest", (event) => {
    const pointerEvent = event.detail.triggeringEvent;
    event.detail.path += `?xPos=${pointerEvent.x}&yPos=${pointerEvent.y}`;
});