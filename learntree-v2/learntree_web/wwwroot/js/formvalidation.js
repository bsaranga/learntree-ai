const validationRegexBank = {
    "email": /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/i
}

validate(createValidationObj());

function validate(validationObj) {
    
    function validator(event, validationEntry, validationCbs) {
        validationCbs.forEach(cb => cb(event, validationEntry));
    }

    Object.keys(validationObj).forEach(key => {
        const validationEntry = validationObj[key];
        const validationCbs = Object.keys(validationObj[key].props).map(prop => getValidationCallback(prop)).filter(cb => cb != null);
        validationObj[key].element.addEventListener('blur', (event) => {
            validator(event, validationEntry, validationCbs);
        });
    });
}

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

function getValidationCallback(validationType) {
    switch (validationType) {
        case "email":
            return emailValidationCb;
        case "required":
            return requiredValidationCb;
        case "minlength":
            return minlengthValidationCb;
        case "equalto":
            return matchValidationCb;
        default:
            return null;
    }
}

function getValidationAttr(validationEntry) {
    return Object.values(validationEntry.msg_holder.attributes).map(attr => attr.name).filter(p => /\w+-validation-enabled/i.test(p));
}

function emailValidationCb(event, validationEntry) {
    const activeKey = 'email-validation-enabled';
    const validationRegex = validationRegexBank["email"];
    
    if (!validationRegex.test(event.target.value)) {
        validationEntry.msg_holder.attributes.setNamedItem(document.createAttribute(activeKey));
        validationEntry.msg_holder.innerHTML = validationEntry.props["email"];
    } else if (getValidationAttr(validationEntry).length == 1 && getValidationAttr(validationEntry).includes(activeKey)) {
        validationEntry.msg_holder.removeAttribute(activeKey);
        validationEntry.msg_holder.innerHTML = "";
    } else if (getValidationAttr(validationEntry).includes(activeKey)) {
        validationEntry.msg_holder.removeAttribute(activeKey);
    }
}

function requiredValidationCb(event, validationEntry) {
    const activeKey = 'required-validation-enabled';
    if (event.target.value == "") {
        validationEntry.msg_holder.attributes.setNamedItem(document.createAttribute(activeKey));
        validationEntry.msg_holder.innerHTML = validationEntry.props["required"];
    } else if (getValidationAttr(validationEntry).length == 1 && getValidationAttr(validationEntry).includes(activeKey)) {
        validationEntry.msg_holder.removeAttribute(activeKey);
        validationEntry.msg_holder.innerHTML = "";
    } else if (getValidationAttr(validationEntry).includes(activeKey)) {
        validationEntry.msg_holder.removeAttribute(activeKey);
    }
}

function minlengthValidationCb(event, validationEntry) {
    const activeKey = 'minlength-validation-enabled';
    const minLength = Number(validationEntry.element.getAttribute('data-val-minlength-min'));
    if (event.target.value != "") {
        if (event.target.value.length < minLength) {
            validationEntry.msg_holder.attributes.setNamedItem(document.createAttribute(activeKey));
            validationEntry.msg_holder.innerHTML = validationEntry.props["minlength"];
        } else if (getValidationAttr(validationEntry).length == 1 && getValidationAttr(validationEntry).includes(activeKey)) {
            validationEntry.msg_holder.removeAttribute(activeKey);
            validationEntry.msg_holder.innerHTML = "";
        } else if (getValidationAttr(validationEntry).includes(activeKey)) {
            validationEntry.msg_holder.removeAttribute(activeKey);
        }
    }
}

function matchValidationCb(event, validationEntry) {
    const activeKey = 'equalto-validation-enabled';
    const dependendElement = document.getElementsByName(validationEntry.props["equalto-other"].substr(2))[0];
    if (event.target.value != "") {
        if (event.target.value != dependendElement.value) {
            validationEntry.msg_holder.attributes.setNamedItem(document.createAttribute(activeKey));
            validationEntry.msg_holder.innerHTML = validationEntry.props["equalto"];
        } else if (getValidationAttr(validationEntry).length == 1 && getValidationAttr(validationEntry).includes(activeKey)) {
            validationEntry.msg_holder.removeAttribute(activeKey);
            validationEntry.msg_holder.innerHTML = "";
        } else if (getValidationAttr(validationEntry).includes(activeKey)) {
            validationEntry.msg_holder.removeAttribute(activeKey);
        }
    }
}