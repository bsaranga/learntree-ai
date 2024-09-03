function googleClickListener() {
    console.log('Google authentication starting...');
    
    const container = document.getElementById('container');
    const overlay = document.getElementById('overlay');

    container.style.transition = "filter 1.5s ease";
    container.style.filter = "brightness(70%) blur(20px)";
    overlay.style = null;
}