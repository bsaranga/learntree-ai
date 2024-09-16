function showSpinner(message, withLongWaitMessage="(Refresh browser to try again)") {
    
}

function googleClickListener() {    
    const container = document.getElementById('container');
    const overlay = document.getElementById('overlay');
    const overlay_message = document.getElementById('overlay_message');
    const long_wait_msg = document.getElementById('long_wait_message');

    container.style.transition = "filter 1.5s ease";
    container.style.filter = "brightness(70%) blur(20px)";
    overlay.style = null;

    const to = setTimeout(() => {
        long_wait_msg.style.transition = "all 1.5s ease";
        long_wait_msg.style.opacity = "100%";
        clearTimeout(to);
    }, 10000);
}


if (location.pathname == "/login") {
    const to = setTimeout(() => {
        if (document.querySelector('.g_id_signin iframe') == null) {
            console.log('didn\'t find iframe');
            location.reload();
        }
        clearInterval(to);
    }, 500);
}