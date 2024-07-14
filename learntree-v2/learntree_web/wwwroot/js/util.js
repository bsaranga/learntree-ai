function clearOverlayOnMouseLeave(elementName) {
    document.getElementById(elementName).addEventListener('mouseleave', () => { document.dispatchEvent(new CustomEvent('clearOverlay'))});
}