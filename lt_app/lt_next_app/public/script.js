function googleClickListener() {    
    const container = document.getElementById('container');
    const overlay = document.getElementById('overlay');
    const long_wait_msg = document.getElementById('long_wait_message');

    container.style.transition = "filter 1.5s ease";
    container.style.filter = "brightness(70%) blur(20px)";
    overlay.style = null;

    const to = setTimeout(() => {
        long_wait_msg.style.transition = "all 1.5s ease";
        long_wait_msg.style.opacity = "100%";
        clearTimeout(to);
    }, 15000);
}