const validationRegexBank = {
    "email": /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/i
}

createValidationObj()["Email"].element.addEventListener('blur', event => {
    getValidator(emailValidationCb, requiredValidationCb)(event, createValidationObj()["Email"]);
});

function createValidationObj() {
    const validationList = Array.from(document.querySelectorAll('[data-val]'));
    const validationMsgHolders = Array.from(document.querySelectorAll('[data-valmsg-for]'));

    const _validationObj = {};
    
    validationList.forEach((item) => {
        
        const key = item.getAttribute('name');
        const msg_holder = validationMsgHolders.filter(e => e.getAttribute('data-valmsg-for') === key)[0];

        if (msg_holder != null) {
            _validationObj[key] = {
                "element": item,
                "props": {}, 
                "msg_holder": msg_holder
            };
            
            for (let i = 0; i < item.attributes.length; i++) {
                if (item.attributes[i].name.startsWith('data-val-')) {
                    _validationObj[key].props[item.attributes[i].name.replace('data-val-', '')] = item.attributes[i].value;
                }
            }
        }
    });

    return _validationObj;
}

function getValidator(...callbacks) {
    return function(event, validationEntry) {
        callbacks.forEach(callback => {
            callback(event, validationEntry);
        });
    }
}

function emailValidationCb(event, validationEntry) {
    const validationRegex = validationRegexBank["email"];
    if (event.target.value != "") {
        if (!validationRegex.test(event.target.value)) {
            validationEntry.msg_holder.innerHTML = validationEntry.props["email"];
        } else {
            validationEntry.msg_holder.innerHTML = "";
        }
    }
}

function requiredValidationCb(event, validationEntry) {
    if (event.target.value == "") {
        validationEntry.msg_holder.innerHTML = validationEntry.props["required"];
    } else {
        validationEntry.msg_holder.innerHTML = "";
    }
}

function emailValidation(validationEntry) {
    validationEntry.element.addEventListener('blur', event => emailValidationCb(event, validationEntry));
}

function requiredValidation(validationEntry) {
    validationEntry.element.addEventListener('blur', event => requiredValidationCb(event, validationEntry));
}

function minlengthValidation() {
    
}

function matchValidation() {
    
}