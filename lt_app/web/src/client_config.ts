function isMobile(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

const client_config = {
    host: "localhost",
    port: 3001,
    get base_url() {
        return `http://${this.host}:${this.port}`;
    }
};

export default client_config;