function isMobile(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

const client_config = {
    base_url: "http://localhost:8000"
};

export default client_config;