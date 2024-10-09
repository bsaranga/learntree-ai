function bindNodeCollection(selectorId, optionCollection) {
    const selector = document.getElementById(selectorId);
    createOptionsList(optionCollection).forEach(optionElement => {
        selector.appendChild(optionElement);
    })
}

function createOptionsList(optionsArray) {
    const optionElements = [];
    
    optionsArray.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option;
        optionElement.text = option;
        optionElements.push(optionElement);
    });

    return optionElements;
}

export {
    bindNodeCollection,
    createOptionsList
}