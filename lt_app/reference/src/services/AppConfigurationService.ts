function toggleDarkMode(state: boolean) {
    const domRoot = document.getElementsByTagName("html")[0];
    if (state && domRoot.classList.length == 0)
        domRoot.classList.add('dark');
    else if (!state && domRoot.classList[0] == 'dark')
        domRoot.classList.remove('dark');
}


export { toggleDarkMode };